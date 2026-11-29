import { describe, expect, it } from 'vitest'
import { forSpeech, stripNikud } from './speech'

describe('stripNikud', () => {
  it('removes vowel points and dagesh but keeps letters', () => {
    expect(stripNikud('תַּרְנְגוֹל')).toBe('תרנגול')
    expect(stripNikud('שֶׁמֶשׁ')).toBe('שמש')
  })
})

describe('forSpeech', () => {
  it('drops question marks so iOS does not say "question mark"', () => {
    expect(forSpeech('כמה יש בסך הכל?')).toBe('כמה יש בסך הכל')
    expect(forSpeech('איזה מספר חסר?')).toBe('איזה מספר חסר')
  })

  it('still strips nikud by default', () => {
    expect(forSpeech('נָכוֹן אוֹ לֹא נָכוֹן?')).toBe('נכון או לא נכון')
  })

  it('keeps Hebrew letters intact', () => {
    expect(forSpeech('כמה יש בסך הכל?')).toMatch(/כמה/)
    expect(forSpeech('כמה יש בסך הכל?').length).toBeGreaterThan(5)
  })
})
