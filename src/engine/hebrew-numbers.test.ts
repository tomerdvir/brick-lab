import { describe, expect, it } from 'vitest'
import { narrate as narrateBalance } from '../activities/math/balance'
import { narrate as narrateCompare } from '../activities/math/compare'
import { narrate as narrateGroups } from '../activities/math/groups'
import { narrate as narrateMissing } from '../activities/math/missing-number'
import { hebrewNumber } from './hebrew-numbers'

describe('hebrewNumber', () => {
  it('counts the way arithmetic is read aloud', () => {
    expect(hebrewNumber(0)).toBe('אפס')
    expect(hebrewNumber(1)).toBe('אחת')
    expect(hebrewNumber(2)).toBe('שתיים')
    expect(hebrewNumber(10)).toBe('עשר')
    expect(hebrewNumber(12)).toBe('שתים עשרה')
    expect(hebrewNumber(20)).toBe('עשרים')
    expect(hebrewNumber(21)).toBe('עשרים ואחת')
    expect(hebrewNumber(100)).toBe('מאה')
  })
})

describe('math narration', () => {
  it('reads a missing-number equation without the answer', () => {
    expect(narrateMissing({ key: 'k', a: 3, op: '+', b: 4, c: 7, blank: 'c' })).toBe('שלוש ועוד ארבע שווה כמה')
    expect(narrateMissing({ key: 'k', a: 8, op: '-', b: 3, c: 5, blank: 'b' })).toBe('שמונה פחות כמה שווה חמש')
  })

  it('reads both compare sides and not which one wins', () => {
    const line = narrateCompare({ key: 'k', left: { a: 2, op: '+', b: 3 }, right: { a: 6 }, answer: '<' })
    expect(line).toBe('איזה צד גדול יותר, שתיים ועוד שלוש או שש')
    expect(line).not.toContain('<')
  })

  it('reads the balance without the missing weight', () => {
    expect(narrateBalance({ key: 'k', a: 3, op: '+', b: 4, rightOp: '+', d: 2, answer: 5 })).toBe(
      'שלוש ועוד ארבע שווה כמה ועוד שתיים',
    )
  })

  it('describes groups without the total', () => {
    expect(narrateGroups({ key: 'k', groups: 5, size: 5, item: '🔵', layout: 'plates', answer: 25 })).toBe(
      'חמש קבוצות. כמה יש בסך הכל',
    )
    expect(narrateGroups({ key: 'k', groups: 3, size: 4, item: '🔵', layout: 'array', answer: 12 })).toBe(
      'שלוש כפול ארבע. כמה יש בסך הכל',
    )
  })
})
