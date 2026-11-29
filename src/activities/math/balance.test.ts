import { describe, expect, it } from 'vitest'
import { expectDeterministic, expectNonNegativeInts, expectVariety, levelsOf, sample } from '../test-helpers'
import activity from './balance'

const MAX_BY_LEVEL = [0, 10, 20, 20]

describe('math.balance', () => {
  it('is deterministic per seed', () => expectDeterministic(activity))

  for (const level of levelsOf(activity)) {
    describe(`level ${level}`, () => {
      const questions = sample(activity, level)

      it('the answer balances both pans', () => {
        for (const q of questions) {
          const left = q.op === '+' ? q.a + q.b : q.a - q.b
          const right = q.rightOp === '+' ? q.answer + q.d : q.answer - q.d
          expect(right).toBe(left)
        }
      })

      it('keeps every number in range', () => {
        for (const q of questions) {
          const left = q.op === '+' ? q.a + q.b : q.a - q.b
          expectNonNegativeInts([q.a, q.b, q.d, q.answer, left], MAX_BY_LEVEL[level])
          expect(q.answer).toBeGreaterThanOrEqual(1)
        }
      })

      it('has variety', () => expectVariety(questions, 20))
    })
  }

  it('level 3 always has a subtraction on one side', () => {
    for (const q of sample(activity, 3)) expect(q.op === '-' || q.rightOp === '-').toBe(true)
  })

  it('levels 1 and 2 only add', () => {
    for (const level of [1, 2]) for (const q of sample(activity, level)) expect([q.op, q.rightOp]).toEqual(['+', '+'])
  })
})
