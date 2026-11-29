import type { AnyActivity } from '../engine/types'
import balance from './math/balance'
import compare from './math/compare'
import groups from './math/groups'
import missingNumber from './math/missing-number'

export const ACTIVITIES: readonly AnyActivity[] = [missingNumber, balance, compare, groups]

export function findActivity(id: string): AnyActivity | undefined {
  return ACTIVITIES.find((a) => a.id === id)
}
