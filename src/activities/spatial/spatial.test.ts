import { describe, expect, it } from 'vitest'
import { EMPTY } from '../../engine/progress'
import { expectDeterministic, expectNonNegativeInts, expectVariety, levelsOf, sample } from '../test-helpers'
import copy from './copy'
import countCubes from './count-cubes'
import mirror, { mirrorIndex } from './mirror'

function expectColours(cells: readonly number[], colors: number) {
  for (const c of cells) expect(c === EMPTY || (c >= 0 && c < colors)).toBe(true)
  for (let k = 0; k < colors; k++) expect(cells).toContain(k)
}

describe('spatial.copy', () => {
  it('is deterministic per seed', () => expectDeterministic(copy))

  const sizes = [0, 3, 4, 5, 5]
  const colours = [0, 2, 3, 4, 4]

  for (const level of levelsOf(copy)) {
    describe(`level ${level}`, () => {
      const questions = sample(copy, level)

      it('has the right size and uses every colour', () => {
        for (const q of questions) {
          expect(q.size).toBe(sizes[level])
          expect(q.colors).toBe(colours[level])
          expect(q.target).toHaveLength(q.size * q.size)
          expectColours(q.target, q.colors)
        }
      })

      it('is neither empty nor full', () => {
        for (const q of questions) {
          const filled = q.target.filter((c) => c !== EMPTY).length
          expect(filled).toBeGreaterThanOrEqual(Math.max(q.colors, Math.floor(q.target.length * 0.35)))
          expect(filled).toBeLessThan(q.target.length)
        }
      })

      it('only hides the target at level 4', () => {
        for (const q of questions) expect(q.hideAfterMs !== undefined).toBe(level >= 4)
      })

      it('has variety', () => expectVariety(questions, 100))
    })
  }
})

describe('spatial.mirror', () => {
  it('is deterministic per seed', () => expectDeterministic(mirror))

  for (const level of levelsOf(mirror)) {
    describe(`level ${level}`, () => {
      const questions = sample(mirror, level)

      it('the target is the given half plus its mirror image', () => {
        for (const q of questions) {
          for (let i = 0; i < q.target.length; i++) {
            const m = mirrorIndex(i, q.rows, q.cols, q.axis)
            expect(q.target[i]).toBe(q.target[m])
            expect(q.locked[i]).toBe(!q.locked[m])
            if (q.locked[i]) expect(q.given[i]).toBe(q.target[i])
            else expect(q.given[i]).toBe(EMPTY)
          }
        }
      })

      it('gives enough to copy, in every colour', () => {
        for (const q of questions) {
          expect(q.given.filter((c) => c !== EMPTY).length).toBeGreaterThanOrEqual(3)
          expectColours(q.given, q.colors)
        }
      })

      it('follows the level sizes', () => {
        const expected = [null, [4, 4, 1, 'vertical'], [4, 6, 2, 'vertical'], [6, 6, 3, 'vertical'], [6, 6, 3, 'horizontal']]
        for (const q of questions) expect([q.rows, q.cols, q.colors, q.axis]).toEqual(expected[level])
      })

      it('has variety', () => expectVariety(questions, 50))
    })
  }
})

describe('spatial.count-cubes', () => {
  it('is deterministic per seed', () => expectDeterministic(countCubes))

  const footprint = [null, [1, null], [2, 2], [3, 3]]
  const maxHeight = [0, 3, 2, 3]

  for (const level of levelsOf(countCubes)) {
    describe(`level ${level}`, () => {
      const questions = sample(countCubes, level)

      it('the answer is the number of cubes', () => {
        for (const q of questions) {
          let total = 0
          for (const row of q.heights) for (const h of row) for (let z = 0; z < h; z++) total++
          expect(q.answer).toBe(total)
          expect(q.answer).toBeGreaterThanOrEqual(2)
        }
      })

      it('every column is at most as tall as the columns behind it', () => {
        for (const q of questions) {
          q.heights.forEach((row, y) =>
            row.forEach((h, x) => {
              if (x > 0) expect(h).toBeLessThanOrEqual(row[x - 1])
              if (y > 0) expect(h).toBeLessThanOrEqual(q.heights[y - 1][x])
            }),
          )
        }
      })

      it('keeps the footprint and heights in range', () => {
        for (const q of questions) {
          const [depth, width] = footprint[level]!
          expect(q.heights).toHaveLength(depth!)
          if (width !== null) for (const row of q.heights) expect(row).toHaveLength(width)
          else expect(q.heights[0].length).toBeGreaterThanOrEqual(2)
          expectNonNegativeInts(q.heights.flat(), maxHeight[level])
          if (level === 1) for (const h of q.heights.flat()) expect(h).toBeGreaterThanOrEqual(1)
        }
      })

      it('has variety', () => expectVariety(questions, level === 1 ? 8 : 10))
    })
  }
})
