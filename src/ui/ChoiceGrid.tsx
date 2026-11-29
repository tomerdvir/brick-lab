import type { ReactNode } from 'react'
import { useAttempts } from './useAttempts'
import './ui.css'

export interface Choice {
  id: string
  content: ReactNode
  label?: string
}

interface Props {
  choices: readonly Choice[]
  correctId: string
  onResult: (firstTry: boolean) => void
  /** Runs on the tap that resolves the question, before onResult (e.g. to speak the word). */
  onCorrect?: () => void
  columns?: number
  className?: string
}

export default function ChoiceGrid({ choices, correctId, onResult, onCorrect, columns, className }: Props) {
  const attempts = useAttempts(onResult)
  const { phase } = attempts

  const tap = (id: string) => {
    if (phase === 'done') return
    if (id === correctId) {
      onCorrect?.()
      attempts.succeed()
    } else if (phase === 'answering') {
      attempts.miss(id)
    }
  }

  return (
    <div
      className={`choice-grid ${className ?? ''}`}
      style={{ gridTemplateColumns: `repeat(${columns ?? Math.min(choices.length, 4)}, minmax(0, 1fr))` }}
    >
      {choices.map((c) => {
        const isCorrect = c.id === correctId
        const state =
          isCorrect && phase === 'done' ? 'correct' : isCorrect && phase === 'revealed' ? 'reveal' : ''
        const dimmed = phase === 'revealed' && !isCorrect
        return (
          <button
            key={c.id}
            className={`choice ${state} ${attempts.shakeClass(c.id)} ${dimmed ? 'dimmed' : ''}`}
            aria-label={c.label}
            onClick={() => tap(c.id)}
            onAnimationEnd={attempts.stopShake}
          >
            {c.content}
          </button>
        )
      })}
    </div>
  )
}
