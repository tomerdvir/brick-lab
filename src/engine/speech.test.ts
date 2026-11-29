import { describe, expect, it } from 'vitest'
import { stripNikud } from './speech'

describe('stripNikud', () => {
  it('removes vowel points and dagesh but keeps letters', () => {
    expect(stripNikud('תַּרְנְגוֹל')).toBe('תרנגול')
    expect(stripNikud('שֶׁמֶשׁ')).toBe('שמש')
  })
})
