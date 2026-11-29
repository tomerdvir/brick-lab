import { useCallback, useEffect, useState } from 'react'
import { loadProgress, saveProgress, type ProgressState } from './engine/progress'
import type { SessionMode } from './engine/session'
import { configureSpeech } from './engine/speech'
import Home from './screens/Home'
import SessionRunner from './screens/SessionRunner'
import Summary from './screens/Summary'

type Screen =
  | { name: 'home' }
  | { name: 'session'; mode: SessionMode; run: number }
  | { name: 'summary'; mode: SessionMode; earned: number }

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  const updateProgress = useCallback((next: ProgressState) => {
    setProgress(next)
    saveProgress(next)
  }, [])

  useEffect(() => {
    configureSpeech({ enabled: progress.settings.sound, keepNikud: progress.settings.speakNikud })
  }, [progress.settings])

  const goHome = useCallback(() => setScreen({ name: 'home' }), [])
  const start = (mode: SessionMode) => setScreen({ name: 'session', mode, run: Date.now() })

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
        />
      )
    case 'summary':
      return <Summary bricksEarned={screen.earned} onHome={goHome} onAgain={() => start(screen.mode)} />
    default:
      return <Home bricks={progress.bricks} onStart={start} />
  }
}
