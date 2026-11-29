import { describe, expect, it } from 'vitest'
import { firstLetter, splitTiles } from '../../data/hebrew'
import { SENTENCES } from '../../data/sentences'
import { WORDS } from '../../data/words'
import { expectDeterministic, expectOneCorrect, levelsOf, sample } from '../test-helpers'
import buildWord from './build-word'
import pictureToWord from './picture-to-word'
import trueFalse from './true-false'
import wordToPicture from './word-to-picture'

const byHe = new Map(WORDS.map((w) => [w.he, w]))
const byEmoji = new Map(WORDS.map((w) => [w.emoji, w]))

describe('reading.word-to-picture', () => {
  it('is deterministic per seed', () => expectDeterministic(wordToPicture))

  for (const level of levelsOf(wordToPicture)) {
    it(`level ${level}: four distinct pictures, exactly one matches the word`, () => {
      for (const q of sample(wordToPicture, level)) {
        expect(q.options).toHaveLength(4)
        expectOneCorrect(q.options, (e) => byEmoji.get(e)!.he === q.word, (e) => e)
        expect(q.answer).toBe(byHe.get(q.word)!.emoji)
      }
    })
  }

  it('targets the right tier per level', () => {
    for (const q of sample(wordToPicture, 1)) expect(byHe.get(q.word)!.tier).toBe(1)
    for (const q of sample(wordToPicture, 2)) expect(byHe.get(q.word)!.tier).toBeLessThanOrEqual(2)
    for (const q of sample(wordToPicture, 3)) expect(byHe.get(q.word)!.tier).toBe(3)
  })

  it('from level 2, distractors share the first letter when possible', () => {
    for (const q of sample(wordToPicture, 2)) {
      const first = firstLetter(q.word)
      const available = WORDS.filter((w) => w.he !== q.word && firstLetter(w.he) === first).length
      const sharing = q.options.filter((e) => e !== q.answer && firstLetter(byEmoji.get(e)!.he) === first).length
      expect(sharing).toBe(Math.min(3, available))
    }
  })
})

describe('reading.picture-to-word', () => {
  it('is deterministic per seed', () => expectDeterministic(pictureToWord))

  for (const level of levelsOf(pictureToWord)) {
    it(`level ${level}: distinct words, exactly one matches the picture`, () => {
      for (const q of sample(pictureToWord, level)) {
        expect(q.options).toHaveLength(level >= 3 ? 4 : 3)
        expectOneCorrect(q.options, (w) => byHe.get(w)!.emoji === q.emoji, (w) => w)
        expect(byHe.get(q.answer)!.emoji).toBe(q.emoji)
      }
    })
  }

  it('level 1 options all start with different letters', () => {
    for (const q of sample(pictureToWord, 1)) {
      expect(new Set(q.options.map(firstLetter)).size).toBe(q.options.length)
    }
  })

  it('level 3 uses only tier 3 words', () => {
    for (const q of sample(pictureToWord, 3)) for (const w of q.options) expect(byHe.get(w)!.tier).toBe(3)
  })
})

describe('reading.build-word', () => {
  it('is deterministic per seed', () => expectDeterministic(buildWord))

  for (const level of levelsOf(buildWord)) {
    it(`level ${level}: tiles rebuild the word and the pool holds them`, () => {
      for (const q of sample(buildWord, level)) {
        expect(q.tiles.join('')).toBe(q.word)
        expect(q.tiles).toEqual(splitTiles(q.word))
        expect(byHe.get(q.word)!.emoji).toBe(q.emoji)
        const rest = [...q.pool]
        for (const t of q.tiles) {
          const i = rest.indexOf(t)
          expect(i).toBeGreaterThanOrEqual(0)
          rest.splice(i, 1)
        }
        expect(rest).toHaveLength(level >= 3 ? 1 : 0)
        for (const extra of rest) expect(q.tiles).not.toContain(extra)
      }
    })
  }

  it('tile counts follow the level', () => {
    for (const q of sample(buildWord, 1)) expect([2, 3]).toContain(q.tiles.length)
    for (const q of sample(buildWord, 2)) expect(q.tiles).toHaveLength(4)
    for (const q of sample(buildWord, 3)) expect(q.tiles.length).toBeGreaterThanOrEqual(5)
  })
})

describe('reading.true-false', () => {
  it('is deterministic per seed', () => expectDeterministic(trueFalse))

  for (const level of levelsOf(trueFalse)) {
    it(`level ${level}: uses a real sentence of that level with its truth value`, () => {
      const qs = sample(trueFalse, level)
      for (const q of qs) {
        const s = SENTENCES.find((x) => x.he === q.sentence)!
        expect(s.isTrue).toBe(q.isTrue)
        expect(s.level).toBe(level)
      }
      expect(qs.filter((q) => q.isTrue).length).toBeGreaterThan(100)
      expect(qs.filter((q) => !q.isTrue).length).toBeGreaterThan(100)
    })
  }
})
