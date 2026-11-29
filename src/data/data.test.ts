import { describe, expect, it } from 'vitest'
import { firstLetter, splitTiles, wordCount } from './hebrew'
import { SENTENCES } from './sentences'
import { WORDS } from './words'

const HEBREW_WITH_NIKUD = /^[\u0591-\u05C7\u05D0-\u05EA ]+$/

describe('words', () => {
  it('have unique text and unique emoji', () => {
    expect(new Set(WORDS.map((w) => w.he)).size).toBe(WORDS.length)
    expect(new Set(WORDS.map((w) => w.emoji)).size).toBe(WORDS.length)
  })

  it('contain only Hebrew letters and nikud, no geresh', () => {
    for (const w of WORDS) expect(w.he).toMatch(HEBREW_WITH_NIKUD)
  })

  it('split into tiles that rebuild the word', () => {
    for (const w of WORDS) {
      const tiles = splitTiles(w.he)
      expect(tiles.join('')).toBe(w.he)
      for (const t of tiles) expect(t[0]).toMatch(/[\u05D0-\u05EA]/)
      expect(firstLetter(w.he)).toBe(tiles[0][0])
    }
  })

  it('has enough words for every build-word level', () => {
    const lengths = WORDS.map((w) => splitTiles(w.he).length)
    expect(lengths.filter((n) => n <= 3).length).toBeGreaterThan(10)
    expect(lengths.filter((n) => n === 4).length).toBeGreaterThan(10)
    expect(lengths.filter((n) => n >= 5).length).toBeGreaterThan(10)
  })
})

describe('sentences', () => {
  it('are unique Hebrew with nikud', () => {
    expect(new Set(SENTENCES.map((s) => s.he)).size).toBe(SENTENCES.length)
    for (const s of SENTENCES) expect(s.he).toMatch(HEBREW_WITH_NIKUD)
  })

  it('level matches length', () => {
    for (const s of SENTENCES) expect(s.level).toBe(wordCount(s.he) <= 3 ? 1 : 2)
  })

  it('each level has true and false sentences', () => {
    for (const level of [1, 2]) {
      const atLevel = SENTENCES.filter((s) => s.level === level)
      expect(atLevel.some((s) => s.isTrue)).toBe(true)
      expect(atLevel.some((s) => !s.isTrue)).toBe(true)
    }
  })
})
