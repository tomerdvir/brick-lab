import { useCallback, useEffect, useState } from 'react'
import { findActivity } from './activities'
import { loadProgress, saveProgress, type ProgressState } from './engine/progress'
import type { SessionMode } from './engine/session'
import { configureSpeech, unlockSpeech } from './engine/speech'
import Baseplate from './screens/Baseplate'
import ContentReview from './screens/ContentReview'
import Home from './screens/Home'
import ParentCorner from './screens/ParentCorner'
import SessionRunner from './screens/SessionRunner'
import Summary from './screens/Summary'

type Screen =
  | { name: 'home' }
  | { name: 'session'; mode: SessionMode; run: number }
  | { name: 'summary'; mode: SessionMode; earned: number }
  | { name: 'baseplate' }
  | { name: 'parent' }
  | { name: 'review' }

function devPreview() {
  if (!import.meta.env.DEV) return undefined
  const params = new URLSearchParams(location.search)
  const activity = findActivity(params.get('activity') ?? '')
  return activity && { activity, level: Number(params.get('level') ?? 1) }
}

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())
  const [preview] = useState(devPreview)
  const [screen, setScreen] = useState<Screen>(() => {
    if (preview) return { name: 'session', mode: preview.activity.area, run: 0 }
    if (location.hash === '#review') return { name: 'review' }
    return { name: 'home' }
  })

  const updateProgress = useCallback((next: ProgressState) => {
    setProgress(next)
    saveProgress(next)
  }, [])

  useEffect(() => {
    configureSpeech({ enabled: progress.settings.sound, keepNikud: progress.settings.speakNikud })
  }, [progress.settings])

  const goHome = useCallback(() => setScreen({ name: 'home' }), [])
  const start = (mode: SessionMode) => {
    unlockSpeech()
    setScreen({ name: 'session', mode, run: Date.now() })
  }
  const build = () => setScreen({ name: 'baseplate' })

  switch (screen.name) {
    case 'session':
      return (
        <SessionRunner
          key={screen.run}
          mode={screen.mode}
          progress={progress}
          onProgress={updateProgress}
          onExit={goHome}
          onFinish={(earned) => setScreen({ name: 'summary', mode: screen.mode, earned })}
          preview={preview}
        />
      )
    case 'summary':
      return (
        <Summary bricksEarned={screen.earned} onHome={goHome} onAgain={() => start(screen.mode)} onBuild={build} />
      )
    case 'baseplate':
      return <Baseplate progress={progress} onProgress={updateProgress} onHome={goHome} />
    case 'parent':
      return (
        <ParentCorner
          progress={progress}
          onProgress={updateProgress}
          onHome={goHome}
          onReview={() => setScreen({ name: 'review' })}
        />
      )
    case 'review':
      return (
        <ContentReview
          onBack={() => {
            history.replaceState(null, '', location.pathname + location.search)
            goHome()
          }}
        />
      )
    default:
      return (
        <Home
          bricks={progress.bricks}
          onStart={start}
          onBuild={build}
          onParent={() => setScreen({ name: 'parent' })}
        />
      )
  }
}
