import type { Rng } from '../../engine/rng'
import { shapeKey, type ShapeSpec } from '../../ui/Shape'

/** The answer plus up to 3 distinct distractors, preferring earlier candidates, in random order. */
export function buildOptions(answer: ShapeSpec, candidates: readonly ShapeSpec[], rng: Rng): ShapeSpec[] {
  const seen = new Set([shapeKey(answer)])
  const picked: ShapeSpec[] = []
  for (const c of candidates) {
    const k = shapeKey(c)
    if (seen.has(k)) continue
    seen.add(k)
    picked.push(c)
    if (picked.length === 3) break
  }
  if (picked.length < 3) throw new Error('Not enough distractors')
  return rng.shuffle([answer, ...picked])
}
