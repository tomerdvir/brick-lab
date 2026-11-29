import { useState } from 'react'
import { useAttempts, type AttemptPhase } from './useAttempts'
import './ui.css'

const MAX_DIGITS = 3

export interface NumberAnswer {
  entry: string
  phase: AttemptPhase
  /** The last wrong number he submitted, if any. */
  lastWrong: number | null
  boxClass: string
  digit(d: number): void
  backspace(): void
  submit(): void
  stopShake(): void
}

export function useNumberAnswer(answer: number, onResult: (firstTry: boolean) => void): NumberAnswer {
  const attempts = useAttempts(onResult)
  const [entry, setEntry] = useState('')
  const [lastWrong, setLastWrong] = useState<number | null>(null)
  const { phase } = attempts

  const boxClass =
    phase === 'done' ? 'correct' : phase === 'revealed' ? 'reveal' : attempts.shakeClass('box')

  return {
    entry,
    phase,
    lastWrong,
    boxClass,
    digit(d) {
      if (phase !== 'answering') return
      setEntry((e) => (e === '0' ? String(d) : (e + d).slice(0, MAX_DIGITS)))
    },
    backspace() {
      if (phase !== 'answering') return
      setEntry((e) => e.slice(0, -1))
    },
    submit() {
      if (phase === 'done' || entry === '') return
      if (phase === 'revealed' || Number(entry) === answer) {
        attempts.succeed()
        return
      }
      setLastWrong(Number(entry))
      attempts.miss('box')
      setEntry(attempts.misses >= 1 ? String(answer) : '')
    },
    stopShake: attempts.stopShake,
  }
}

export function AnswerBox({ state }: { state: NumberAnswer }) {
  return (
    <button
      className={`answer-box ${state.entry === '' ? 'empty' : ''} ${state.boxClass}`}
      onClick={() => state.phase === 'revealed' && state.submit()}
      onAnimationEnd={state.stopShake}
    >
      {state.entry === '' ? '?' : state.entry}
    </button>
  )
}

export default function NumberPad({ state }: { state: NumberAnswer }) {
  const locked = state.phase !== 'answering'
  return (
    <div className="number-pad ltr">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
        <button key={d} className="pad-key" disabled={locked} onClick={() => state.digit(d)}>
          {d}
        </button>
      ))}
      <button className="pad-key pad-back" disabled={locked} onClick={state.backspace} aria-label="backspace">
        ⌫
      </button>
      <button className="pad-key" disabled={locked} onClick={() => state.digit(0)}>
        0
      </button>
      <button
        className={`pad-key pad-ok ${state.phase === 'revealed' ? 'reveal' : ''}`}
        disabled={state.phase === 'done'}
        onClick={state.submit}
        aria-label="ok"
      >
        ✓
      </button>
    </div>
  )
}
