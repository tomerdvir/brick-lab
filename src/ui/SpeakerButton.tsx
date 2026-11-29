import { useState } from 'react'
import { isSpeechEnabled, speak } from '../engine/speech'

export default function SpeakerButton({ text, className }: { text: string; className?: string }) {
  const [phase, setPhase] = useState<'idle' | 'speaking' | 'error'>('idle')

  if (!isSpeechEnabled()) return null

  return (
    <button
      className={`icon-btn ${className ?? ''} ${phase === 'speaking' ? 'speaking' : ''} ${phase === 'error' ? 'speak-error' : ''}`}
      aria-label="speak"
      onClick={() => {
        setPhase('speaking')
        speak(text, {
          onEnd: () => setPhase('idle'),
          onError: () => {
            setPhase('error')
            window.setTimeout(() => setPhase('idle'), 1200)
          },
        })
      }}
    >
      🔊
    </button>
  )
}
