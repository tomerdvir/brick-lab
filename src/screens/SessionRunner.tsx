import { useCallback, useRef, useState } from 'react'
import { ACTIVITIES } from '../activities'
import { getLevel, recordResult, rememberKey, type ProgressState } from '../engine/progress'
import { createRng, randomSeed } from '../engine/rng'
import { buildSessionPlan, generateFresh, SESSION_LENGTH, type SessionMode } from '../engine/session'
import type { AnyActivity } from '../engine/types'
import Feedback from '../ui/Feedback'
import SpeakerButton from '../ui/SpeakerButton'
import './SessionRunner.css'

interface Props {
  mode: SessionMode
  progress: ProgressState
  onProgress: (next: ProgressState) => void
  onExit: () => void
  onFinish: (bricksEarned: number) => void
  /** Dev preview: every question from one activity at a fixed level. */
  preview?: { activity: AnyActivity; level: number }
}

interface Current {
  index: number
  activity: AnyActivity
  question: { key: string }
}

export default function SessionRunner({ mode, progress, onProgress, onExit, onFinish, preview }: Props) {
  const rng = useRef(createRng(randomSeed())).current
  const [plan] = useState(() =>
    preview ? new Array(SESSION_LENGTH).fill(preview.activity) : buildSessionPlan(mode, ACTIVITIES, rng),
  )
  const progressRef = useRef(progress)
  progressRef.current = progress

  const questionFor = (index: number, state: ProgressState): Current => {
    const activity = plan[index]
    const level = preview?.level ?? getLevel(state, activity.id)
    const question = generateFresh(activity, level, rng, state.recentKeys)
    return { index, activity, question }
  }

  const [current, setCurrent] = useState<Current>(() => questionFor(0, progress))
  const [feedback, setFeedback] = useState<number | null>(null)
  const earnedRef = useRef(0)

  const handleResult = useCallback(
    (firstTry: boolean) => {
      if (feedback !== null) return
      const { activity, question } = current
      const result = recordResult(progressRef.current, activity.id, activity.maxLevel, firstTry)
      const next = rememberKey(result.state, question.key)
      progressRef.current = next
      onProgress(next)
      earnedRef.current += result.bricksEarned
      setFeedback(result.bricksEarned)
    },
    [current, feedback, onProgress],
  )

  const advance = useCallback(() => {
    if (feedback === null) return
    setFeedback(null)
    const nextIndex = current.index + 1
    if (nextIndex >= SESSION_LENGTH) {
      onFinish(earnedRef.current)
      return
    }
    setCurrent(questionFor(nextIndex, progressRef.current))
    // questionFor only reads refs and the fixed plan.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [current, feedback, onFinish])

  const { activity, question, index } = current
  const Component = activity.Component

  return (
    <div className="screen session">
      <header className="session-bar">
        <button className="icon-btn" onClick={onExit} aria-label="home">
          🏠
        </button>
        <div className="session-progress">
          {Array.from({ length: SESSION_LENGTH }, (_, i) => (
            <span key={i} className={i < index || (i === index && feedback !== null) ? 'filled' : ''} />
          ))}
        </div>
        <SpeakerButton text={activity.instructionHe} />
      </header>
      <Component key={`${index}:${question.key}`} question={question} onResult={handleResult} />
      {feedback !== null && <Feedback bricks={feedback} onDone={advance} />}
    </div>
  )
}
