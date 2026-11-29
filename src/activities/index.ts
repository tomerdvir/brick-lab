import type { AnyActivity } from '../engine/types'
import balance from './math/balance'
import compare from './math/compare'
import groups from './math/groups'
import missingNumber from './math/missing-number'
import matrix from './patterns/matrix'
import next from './patterns/next'
import numbers from './patterns/numbers'
import buildWord from './reading/build-word'
import copy from './spatial/copy'
import countCubes from './spatial/count-cubes'
import mirror from './spatial/mirror'
import pictureToWord from './reading/picture-to-word'
import trueFalse from './reading/true-false'
import wordToPicture from './reading/word-to-picture'

export const ACTIVITIES: readonly AnyActivity[] = [
  missingNumber,
  balance,
  compare,
  groups,
  wordToPicture,
  pictureToWord,
  buildWord,
  trueFalse,
  next,
  numbers,
  matrix,
  copy,
  mirror,
  countCubes,
]

export function findActivity(id: string): AnyActivity | undefined {
  return ACTIVITIES.find((a) => a.id === id)
}
