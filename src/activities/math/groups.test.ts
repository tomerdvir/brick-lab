import { describe, expect, it } from 'vitest'
import { expectDeterministic, expectNonNegativeInts, expectVariety, levelsOf, sample } from '../test-helpers'
import activity from './groups'

const MAX_BY_LEVEL = [0, 10, 50, 16, 16]

describe('math.groups', () => {
  it('is deterministic per seed', () => expectDeterministic(activity))

  for (const level of levelsOf(activity)) {
    describe(`level ${level}`, () => {
      const questions = sample(activity, level)

      it('the answer is groups times size', () => {
        for (const q of questions) {
          let total = 0
          for (let g = 0; g < q.groups; g++) total += q.size
          expect(q.answer).toBe(total)
        }
      })

      it('keeps every number in range', () => {
        for (const q of questions) {
          expectNonNegativeInts([q.groups, q.size, q.answer], MAX_BY_LEVEL[level])
          expect(q.size).toBeGreaterThanOrEqual(1)
        }
      })

      it('has variety', () => expectVariety(questions, level === 1 ? 15 : 20))
    })
  }

  it('follows the level rules', () => {
    for (const q of sample(activity, 1)) expect(q.groups).toBe(2)
    for (const q of sample(activity, 2)) expect([2, 5, 10]).toContain(q.size)
    for (const level of [3, 4]) {
      for (const q of sample(activity, level)) {
        expect([3, 4]).toContain(q.groups)
        expect([3, 4]).toContain(q.size)
        expect(q.layout).toBe(level === 4 ? 'array' : 'plates')
      }
    }
  })
})
