import { describe, expect, it } from 'vitest'
import { expectDeterministic, expectNonNegativeInts, expectVariety, levelsOf, sample } from '../test-helpers'
import activity, { answerOf } from './missing-number'

const MAX_BY_LEVEL = [0, 10, 10, 20, 100, 99]

describe('math.missing-number', () => {
  it('is deterministic per seed', () => expectDeterministic(activity))

  for (const level of levelsOf(activity)) {
    describe(`level ${level}`, () => {
      const questions = sample(activity, level)

      it('stores a correct equation and answer', () => {
        for (const q of questions) {
          expect(q.op === '+' ? q.a + q.b : q.a - q.b).toBe(q.c)
          const blankValue = { a: q.a, b: q.b, c: q.c }[q.blank]
          expect(answerOf(q)).toBe(blankValue)
        }
      })

      it('keeps every number in range', () => {
        for (const q of questions) expectNonNegativeInts([q.a, q.b, q.c], MAX_BY_LEVEL[level])
      })

      it('has variety', () => expectVariety(questions, 15))
    })
  }

  it('level 1 only asks a + _ = c', () => {
    for (const q of sample(activity, 1)) {
      expect(q.op).toBe('+')
      expect(q.blank).toBe('b')
    }
  })

  it('level 4 uses whole tens', () => {
    for (const q of sample(activity, 4)) for (const v of [q.a, q.b, q.c]) expect(v % 10).toBe(0)
  })

  it('level 5 is two-digit with one-digit, crossing a ten', () => {
    for (const q of sample(activity, 5)) {
      expect(q.a).toBeGreaterThanOrEqual(10)
      expect(q.b).toBeGreaterThanOrEqual(1)
      expect(q.b).toBeLessThanOrEqual(9)
      expect(Math.floor(q.a / 10)).not.toBe(Math.floor(q.c / 10))
    }
  })
})
