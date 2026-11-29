import type { AnyActivity } from '../engine/types'
import missingNumber from './math/missing-number'

export const ACTIVITIES: readonly AnyActivity[] = [missingNumber]

export function findActivity(id: string): AnyActivity | undefined {
  return ACTIVITIES.find((a) => a.id === id)
}
