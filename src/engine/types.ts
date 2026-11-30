import type { FC } from 'react'
import type { Area } from './areas'
import type { Rng } from './rng'

export interface QuestionProps<Q> {
  question: Q
  onResult: (firstTry: boolean) => void
}

export interface Activity<Q extends { key: string }> {
  id: string
  area: Area
  maxLevel: number
  /** Short Hebrew instruction, also shown on screen. */
  instructionHe: string
  /** What to read aloud for this question. Falls back to instructionHe. Must not reveal the answer. */
  narrate?(question: Q): string
  /** Pure: no DOM, no Math.random. */
  generate(level: number, rng: Rng): Q
  Component: FC<QuestionProps<Q>>
}

// oxlint-disable-next-line no-explicit-any
export type AnyActivity = Activity<any>
