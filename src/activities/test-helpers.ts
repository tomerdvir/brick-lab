import { expect } from 'vitest'
import { createRng } from '../engine/rng'
import type { Activity } from '../engine/types'

export const SAMPLES_PER_LEVEL = 300

export function levelsOf(activity: { maxLevel: number }): number[] {
  return Array.from({ length: activity.maxLevel }, (_, i) => i + 1)
}

export function sample<Q extends { key: string }>(activity: Activity<Q>, level: number): Q[] {
  return Array.from({ length: SAMPLES_PER_LEVEL }, (_, i) =>
    activity.generate(level, createRng(level * 100_003 + i * 7919 + 1)),
  )
}

export function expectDeterministic<Q extends { key: string }>(activity: Activity<Q>): void {
  for (const level of levelsOf(activity)) {
    for (const seed of [1, 42, 2026]) {
      expect(activity.generate(level, createRng(seed))).toEqual(activity.generate(level, createRng(seed)))
    }
  }
}

/** Exactly one correct option and no duplicates, compared by a string identity. */
export function expectOneCorrect<T>(options: readonly T[], isCorrect: (o: T) => boolean, id: (o: T) => string): void {
  expect(options.filter(isCorrect)).toHaveLength(1)
  expect(new Set(options.map(id)).size).toBe(options.length)
}

export function expectNonNegativeInts(values: readonly number[], max: number): void {
  for (const v of values) {
    expect(Number.isInteger(v)).toBe(true)
    expect(v).toBeGreaterThanOrEqual(0)
    expect(v).toBeLessThanOrEqual(max)
  }
}

export function expectVariety<Q extends { key: string }>(questions: readonly Q[], minDistinct: number): void {
  expect(new Set(questions.map((q) => q.key)).size).toBeGreaterThanOrEqual(minDistinct)
}
