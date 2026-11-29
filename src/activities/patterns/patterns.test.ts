import { describe, expect, it } from 'vitest'
import { shapeKey } from '../../ui/Shape'
import { expectDeterministic, expectNonNegativeInts, expectOneCorrect, expectVariety, levelsOf, sample } from '../test-helpers'
import matrix from './matrix'
import next, { itemAt } from './next'
import numbers from './numbers'

describe('patterns.next', () => {
  it('is deterministic per seed', () => expectDeterministic(next))

  for (const level of levelsOf(next)) {
    describe(`level ${level}`, () => {
      const questions = sample(next, level)

      it('the sequence and answer follow the rule', () => {
        for (const q of questions) {
          q.sequence.forEach((s, i) => expect(shapeKey(s)).toBe(shapeKey(itemAt(q.rule, i))))
          expect(shapeKey(q.answer)).toBe(shapeKey(itemAt(q.rule, q.sequence.length)))
        }
      })

      it('has four distinct options with exactly one correct', () => {
        for (const q of questions) {
          expect(q.options).toHaveLength(4)
          expectOneCorrect(q.options, (o) => shapeKey(o) === shapeKey(q.answer), shapeKey)
        }
      })

      it('shows at least two full repeats and fits on screen', () => {
        for (const q of questions) {
          expect(q.sequence.length).toBeGreaterThanOrEqual(4)
          expect(q.sequence.length).toBeLessThanOrEqual(10)
          if (q.rule.kind === 'unit') expect(q.sequence.length).toBeGreaterThanOrEqual(2 * q.rule.unit.length)
        }
      })

      it('has variety', () => expectVariety(questions, 50))
    })
  }

  it('uses the right rule kinds per level', () => {
    for (const q of sample(next, 1)) expect(q.rule.kind === 'unit' && q.rule.unit.length <= 3).toBe(true)
    for (const q of sample(next, 3)) expect(q.rule.kind).toBe('cycles')
    for (const q of sample(next, 4)) expect(['grow', 'rotate']).toContain(q.rule.kind)
  })
})

describe('patterns.numbers', () => {
  it('is deterministic per seed', () => expectDeterministic(numbers))

  for (const level of levelsOf(numbers)) {
    describe(`level ${level}`, () => {
      const questions = sample(numbers, level)

      it('every number follows the rule', () => {
        for (const q of questions) {
          for (let i = 1; i < q.seq.length; i++) {
            const prev = q.seq[i - 1]
            const expected =
              q.rule.kind === 'step' ? prev + q.rule.step : q.rule.kind === 'double' ? prev * 2 : prev + q.rule.steps[(i - 1) % 2]
            expect(q.seq[i]).toBe(expected)
          }
          expect(q.blank).toBeGreaterThanOrEqual(1)
          expect(q.blank).toBeLessThan(q.seq.length)
        }
      })

      it('keeps every number in range', () => {
        for (const q of questions) expectNonNegativeInts(q.seq, 100)
      })

      it('has variety', () => expectVariety(questions, 40))
    })
  }

  it('uses the right steps per level', () => {
    const steps = (level: number) =>
      new Set(sample(numbers, level).map((q) => (q.rule.kind === 'step' ? q.rule.step : q.rule.kind)))
    expect([...steps(1)].sort()).toEqual([1, 2])
    expect([...steps(2)].sort()).toEqual([-1, -2, 10, 5].sort())
    expect([...steps(3)].sort()).toEqual([-3, 3, 4].sort())
    expect([...steps(4)].sort()).toEqual(['alt', 'double'])
  })
})

describe('patterns.matrix', () => {
  it('is deterministic per seed', () => expectDeterministic(matrix))

  for (const level of levelsOf(matrix)) {
    describe(`level ${level}`, () => {
      const questions = sample(matrix, level)

      it('rows share the row attribute and columns share the column attribute', () => {
        for (const q of questions) {
          const at = (r: number, c: number) => q.cells[r * q.size + c]
          for (let r = 0; r < q.size; r++) {
            for (let c = 0; c < q.size; c++) {
              expect(at(r, c).shape).toBe(at(r, 0).shape)
              if (level !== 3) expect(at(r, c).color).toBe(at(0, c).color)
              if (level === 3) expect(at(r, c).count).toBe(at(0, c).count)
            }
          }
          expect(shapeKey(q.answer)).toBe(shapeKey(q.cells[q.cells.length - 1]))
        }
      })

      it('level 4 counts form a latin square', () => {
        if (level !== 4) return
        for (const q of questions) {
          for (let r = 0; r < 3; r++) {
            expect(new Set([0, 1, 2].map((c) => q.cells[r * 3 + c].count)).size).toBe(3)
            expect(new Set([0, 1, 2].map((c) => q.cells[c * 3 + r].count)).size).toBe(3)
          }
        }
      })

      it('has four distinct options with exactly one correct', () => {
        for (const q of questions) {
          expect(q.options).toHaveLength(4)
          expectOneCorrect(q.options, (o) => shapeKey(o) === shapeKey(q.answer), shapeKey)
        }
      })

      it('has the right size', () => {
        for (const q of questions) {
          expect(q.size).toBe(level === 1 ? 2 : 3)
          expect(q.cells).toHaveLength(q.size * q.size)
        }
      })
    })
  }
})
