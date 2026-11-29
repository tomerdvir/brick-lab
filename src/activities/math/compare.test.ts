import { describe, expect, it } from 'vitest'
import { expectDeterministic, expectNonNegativeInts, expectVariety, levelsOf, sample } from '../test-helpers'
import activity, { type Side } from './compare'

const MAX_BY_LEVEL = [0, 10, 10, 20]

function evaluate(side: Side): number {
  if (side.op === undefined) return side.a
  return side.op === '+' ? side.a + side.b! : side.a - side.b!
}

const numbersOf = (s: Side) => (s.b === undefined ? [s.a, evaluate(s)] : [s.a, s.b, evaluate(s)])

describe('math.compare', () => {
  it('is deterministic per seed', () => expectDeterministic(activity))

  for (const level of levelsOf(activity)) {
    describe(`level ${level}`, () => {
      const questions = sample(activity, level)

      it('stores the true relation', () => {
        for (const q of questions) {
          const l = evaluate(q.left)
          const r = evaluate(q.right)
          expect(q.answer).toBe(l < r ? '<' : l > r ? '>' : '=')
        }
      })

      it('keeps every number in range', () => {
        for (const q of questions) expectNonNegativeInts([...numbersOf(q.left), ...numbersOf(q.right)], MAX_BY_LEVEL[level])
      })

      it('uses all three relations', () => {
        const counts = { '<': 0, '=': 0, '>': 0 }
        for (const q of questions) counts[q.answer]++
        for (const c of Object.values(counts)) expect(c).toBeGreaterThan(50)
      })

      it('has variety', () => expectVariety(questions, 40))
    })
  }

  it('level 1 compares a number with a sum', () => {
    for (const q of sample(activity, 1)) {
      const ops = [q.left.op, q.right.op]
      expect(ops).toContain(undefined)
      expect(ops).toContain('+')
    }
  })

  it('level 3 always has a subtraction', () => {
    for (const q of sample(activity, 3)) expect([q.left.op, q.right.op]).toContain('-')
  })
})
