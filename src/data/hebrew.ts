const LETTER = /[\u05D0-\u05EA]/
const MARK = /[\u0591-\u05C7]/

/** Splits a word into tiles: one letter plus the combining marks that follow it. */
export function splitTiles(word: string): string[] {
  const tiles: string[] = []
  for (const ch of word) {
    if (LETTER.test(ch)) tiles.push(ch)
    else if (MARK.test(ch) && tiles.length > 0) tiles[tiles.length - 1] += ch
  }
  return tiles
}

export function firstLetter(word: string): string {
  return [...word].find((ch) => LETTER.test(ch)) ?? ''
}

export function wordCount(sentence: string): number {
  return sentence.trim().split(/\s+/).length
}
