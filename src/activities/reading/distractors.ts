import type { Rng } from '../../engine/rng'
import type { Word } from '../../data/words'

/**
 * Picks `count` words other than the target, taking preferred words first (in random order)
 * and skipping any word `accept` rejects given the ones already picked.
 */
export function pickDistractors(
  target: Word,
  pool: readonly Word[],
  count: number,
  rng: Rng,
  prefer: (w: Word) => boolean = () => false,
  accept: (w: Word, picked: readonly Word[]) => boolean = () => true,
): Word[] {
  const others = rng.shuffle(pool.filter((w) => w.he !== target.he))
  const ordered = [...others.filter(prefer), ...others.filter((w) => !prefer(w))]
  const picked: Word[] = []
  for (const w of ordered) {
    if (picked.length === count) break
    if (accept(w, picked)) picked.push(w)
  }
  if (picked.length < count) throw new Error(`Not enough distractors for ${target.he}`)
  return picked
}
