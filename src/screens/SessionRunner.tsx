import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { ACTIVITIES } from '../activities'
import { getLevel, recordResult, rememberKey, type ProgressState } from '../engine/progress'
import { createRng, randomSeed, type Rng } from '../engine/rng'
import { buildSessionPlan, generateFresh, SESSION_LENGTH, type SessionMode } from '../engine/session'
import { speak, stopSpeech } from '../engine/speech'
import type { AnyActivity } from '../engine/types'
import Feedback from '../ui/Feedback'
import FitStage from '../ui/FitStage'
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

interface Session {
  rng: Rng
  plan: AnyActivity[]
  fixedLevel?: number
}

function questionFor(session: Session, index: number, state: ProgressState): Current {
  const activity = session.plan[index]
  const level = session.fixedLevel ?? getLevel(state, activity.id)
  return { index, activity, question: generateFresh(activity, level, session.rng, state.recentKeys) }
}

export default function SessionRunner({ mode, progress, onProgress, onExit, onFinish, preview }: Props) {
  const [session] = useState<Session>(() => {
    const rng = createRng(randomSeed())
    const plan = preview ? new Array(SESSION_LENGTH).fill(preview.activity) : buildSessionPlan(mode, ACTIVITIES, rng)
    return { rng, plan, fixedLevel: preview?.level }
  })
  const [current, setCurrent] = useState<Current>(() => questionFor(session, 0, progress))
  const [feedback, setFeedback] = useState<number | null>(null)
  const [earned, setEarned] = useState(0)

  // Handlers fire between renders, so they read the latest progress from here.
  const progressRef = useRef(progress)
  useLayoutEffect(() => {
    progressRef.current = progress
  }, [progress])

  const handleResult = useCallback(
    (firstTry: boolean) => {
      if (feedback !== null) return
      const { activity, question } = current
      const result = recordResult(progressRef.current, activity.id, activity.maxLevel, firstTry)
      const next = rememberKey(result.state, question.key)
      progressRef.current = next
      onProgress(next)
      setEarned((e) => e + result.bricksEarned)
      setFeedback(result.bricksEarned)
    },
    [current, feedback, onProgress],
  )

  const advance = useCallback(() => {
    if (feedback === null) return
    setFeedback(null)
    const nextIndex = current.index + 1
    if (nextIndex >= SESSION_LENGTH) onFinish(earned)
    else setCurrent(questionFor(session, nextIndex, progressRef.current))
  }, [current, earned, feedback, onFinish, session])

  const { activity, question, index } = current
  const Component = activity.Component
  const spoken = activity.narrate?.(question) ?? activity.instructionHe

  // Read the question as soon as it appears. This still runs inside the tap that
  // opened the session, which is what Chrome and Safari require to make sound.
  useLayoutEffect(() => {
    speak(spoken)
    return () => stopSpeech()
  }, [question.key, spoken])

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
        <SpeakerButton text={spoken} />
      </header>
      <SpeakerButton text={spoken} className="session-instruction" label={activity.instructionHe} />
      <FitStage>
        <Component key={`${index}:${question.key}`} question={question} onResult={handleResult} />
      </FitStage>
      {feedback !== null && <Feedback bricks={feedback} onDone={advance} />}
    </div>
  )
}
