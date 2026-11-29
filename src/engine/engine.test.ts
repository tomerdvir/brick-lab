import { describe, expect, it } from 'vitest'
import type { Area } from './areas'
import {
  defaultProgress,
  EMPTY,
  getLevel,
  loadProgress,
  recordResult,
  rememberKey,
  RECENT_LIMIT,
  resetProgress,
  saveProgress,
  setLevel,
  STORAGE_KEY,
  tapBaseplate,
} from './progress'
import { createRng } from './rng'
import { buildSessionPlan, generateFresh, SESSION_LENGTH } from './session'
import type { AnyActivity } from './types'

describe('rng', () => {
  it('is deterministic and stays in range', () => {
    const a = createRng(7)
    const b = createRng(7)
    for (let i = 0; i < 1000; i++) {
      const x = a.int(3, 9)
      expect(x).toBe(b.int(3, 9))
      expect(x).toBeGreaterThanOrEqual(3)
      expect(x).toBeLessThanOrEqual(9)
    }
  })

  it('shuffle keeps the same items', () => {
    const rng = createRng(1)
    expect(rng.shuffle([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5])
  })
})

describe('progress', () => {
  it('moves up after 2 first-try corrects and down after 2 misses', () => {
    let s = defaultProgress()
    s = recordResult(s, 'x', 3, true).state
    expect(getLevel(s, 'x')).toBe(1)
    s = recordResult(s, 'x', 3, true).state
    expect(getLevel(s, 'x')).toBe(2)
    s = recordResult(s, 'x', 3, false).state
    s = recordResult(s, 'x', 3, true).state
    s = recordResult(s, 'x', 3, false).state
    expect(getLevel(s, 'x')).toBe(2)
    s = recordResult(s, 'x', 3, false).state
    expect(getLevel(s, 'x')).toBe(1)
    s = recordResult(s, 'x', 3, false).state
    s = recordResult(s, 'x', 3, false).state
    expect(getLevel(s, 'x')).toBe(1)
  })

  it('never goes above maxLevel', () => {
    let s = defaultProgress()
    for (let i = 0; i < 20; i++) s = recordResult(s, 'x', 3, true).state
    expect(getLevel(s, 'x')).toBe(3)
  })

  it('awards 2 bricks for first try and 1 otherwise', () => {
    const first = recordResult(defaultProgress(), 'x', 3, true)
    expect(first.bricksEarned).toBe(2)
    const second = recordResult(first.state, 'x', 3, false)
    expect(second.bricksEarned).toBe(1)
    expect(second.state.bricks).toBe(3)
  })

  it('keeps only the last recent keys', () => {
    let s = defaultProgress()
    for (let i = 0; i < RECENT_LIMIT + 5; i++) s = rememberKey(s, `k${i}`)
    expect(s.recentKeys).toHaveLength(RECENT_LIMIT)
    expect(s.recentKeys.at(-1)).toBe(`k${RECENT_LIMIT + 4}`)
  })

  it('clamps parent-set levels', () => {
    expect(getLevel(setLevel(defaultProgress(), 'x', 9, 4), 'x')).toBe(4)
    expect(getLevel(setLevel(defaultProgress(), 'x', 0, 4), 'x')).toBe(1)
  })

  it('baseplate: placing costs a brick, removing refunds it, recolouring is free', () => {
    let s = { ...defaultProgress(), bricks: 1 }
    s = tapBaseplate(s, 5, 2)!
    expect(s.baseplate[5]).toBe(2)
    expect(s.bricks).toBe(0)
    expect(tapBaseplate(s, 6, 2)).toBeNull()
    s = tapBaseplate(s, 5, 3)!
    expect(s.baseplate[5]).toBe(3)
    expect(s.bricks).toBe(0)
    s = tapBaseplate(s, 5, 3)!
    expect(s.baseplate[5]).toBe(EMPTY)
    expect(s.bricks).toBe(1)
    expect(tapBaseplate(s, 5, EMPTY)).toBeNull()
    s = tapBaseplate(tapBaseplate(s, 7, 0)!, 7, EMPTY)!
    expect(s.baseplate[7]).toBe(EMPTY)
    expect(s.bricks).toBe(1)
  })

  it('reset keeps settings only', () => {
    const s = { ...recordResult(defaultProgress(), 'x', 3, true).state, settings: { sound: false, speakNikud: true } }
    expect(resetProgress(s)).toEqual({ ...defaultProgress(), settings: { sound: false, speakNikud: true } })
  })

  it('round-trips through storage and survives garbage', () => {
    const store = new Map<string, string>()
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) }
    const s = recordResult(defaultProgress(), 'x', 3, true).state
    saveProgress(s, storage)
    expect(loadProgress(storage)).toEqual(s)
    store.set(STORAGE_KEY, '{not json')
    expect(loadProgress(storage)).toEqual(defaultProgress())
  })
})

function fakeActivity(id: string, area: Area): AnyActivity {
  let n = 0
  return {
    id,
    area,
    maxLevel: 1,
    instructionHe: '',
    generate: () => ({ key: `${id}-${n++ % 3}` }),
    Component: () => null,
  }
}

describe('session', () => {
  const acts = [
    fakeActivity('m1', 'math'),
    fakeActivity('m2', 'math'),
    fakeActivity('r1', 'reading'),
    fakeActivity('p1', 'patterns'),
    fakeActivity('s1', 'spatial'),
  ]

  it('mix cycles through the areas', () => {
    const plan = buildSessionPlan('mix', acts, createRng(3))
    expect(plan).toHaveLength(SESSION_LENGTH)
    for (let i = 4; i < plan.length; i++) expect(plan[i].area).toBe(plan[i - 4].area)
    expect(new Set(plan.slice(0, 4).map((a) => a.area)).size).toBe(4)
  })

  it('an area session never repeats an activity back to back', () => {
    for (let seed = 0; seed < 50; seed++) {
      const plan = buildSessionPlan('math', acts, createRng(seed))
      expect(plan.every((a) => a.area === 'math')).toBe(true)
      for (let i = 1; i < plan.length; i++) expect(plan[i].id).not.toBe(plan[i - 1].id)
    }
  })

  it('avoids recently seen keys when it can', () => {
    const act = fakeActivity('m1', 'math')
    const q = generateFresh(act, 1, createRng(1), ['m1-0', 'm1-1'])
    expect(q.key).toBe('m1-2')
  })
})
