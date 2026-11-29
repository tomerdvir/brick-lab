import { AREAS, type Area } from './areas'
import type { Rng } from './rng'
import type { Activity, AnyActivity } from './types'

export const SESSION_LENGTH = 10
export const MAX_REGENERATE_TRIES = 10

export type SessionMode = Area | 'mix'

/**
 * Picks the activity for each question. "mix" cycles through the areas; a single area
 * gives every question from that area. The same activity never follows itself within an area.
 */
export function buildSessionPlan(
  mode: SessionMode,
  activities: readonly AnyActivity[],
  rng: Rng,
  length = SESSION_LENGTH,
): AnyActivity[] {
  const areas =
    mode === 'mix'
      ? AREAS.map((a) => a.id).filter((id) => activities.some((act) => act.area === id))
      : [mode]
  if (areas.length === 0 || !activities.some((a) => areas.includes(a.area))) {
    throw new Error(`No activities for mode ${mode}`)
  }

  const lastByArea = new Map<Area, string>()
  const start = rng.int(0, areas.length - 1)
  const plan: AnyActivity[] = []
  for (let i = 0; i < length; i++) {
    const area = areas[(start + i) % areas.length]
    const pool = activities.filter((a) => a.area === area)
    const fresh = pool.length > 1 ? pool.filter((a) => a.id !== lastByArea.get(area)) : pool
    const picked = rng.pick(fresh)
    lastByArea.set(area, picked.id)
    plan.push(picked)
  }
  return plan
}

/** Generates a question whose key is not among the recent ones, giving up after a few tries. */
export function generateFresh<Q extends { key: string }>(
  activity: Activity<Q>,
  level: number,
  rng: Rng,
  recentKeys: readonly string[],
): Q {
  const recent = new Set(recentKeys)
  let question = activity.generate(level, rng)
  for (let i = 1; i < MAX_REGENERATE_TRIES && recent.has(question.key); i++) {
    question = activity.generate(level, rng)
  }
  return question
}
