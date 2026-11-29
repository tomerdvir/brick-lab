import { useState } from 'react'
import { isSpeechEnabled, speak } from '../engine/speech'

export default function SpeakerButton({
  text,
  className,
  label,
}: {
  text: string
  className?: string
  /** Optional visible label; defaults to the speaker emoji only. */
  label?: string
}) {
  const [phase, setPhase] = useState<'idle' | 'speaking' | 'error'>('idle')

  if (!isSpeechEnabled()) return null

  return (
    <button
      type="button"
      className={`icon-btn ${className ?? ''} ${phase === 'speaking' ? 'speaking' : ''} ${phase === 'error' ? 'speak-error' : ''}`}
      aria-label="speak"
      onClick={(event) => {
        event.stopPropagation()
        // Speak first — scheduling React state before speak() can cancel Chrome audio.
        speak(text, {
          onStart: () => setPhase('speaking'),
          onEnd: () => setPhase('idle'),
          onError: () => {
            setPhase('error')
            window.setTimeout(() => setPhase('idle'), 1200)
          },
        })
      }}
    >
      {label ?? '🔊'}
    </button>
  )
}
