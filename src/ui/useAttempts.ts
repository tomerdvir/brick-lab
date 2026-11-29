import { useCallback, useRef, useState } from 'react'

export type AttemptPhase = 'answering' | 'revealed' | 'done'

export interface Attempts {
  phase: AttemptPhase
  misses: number
  /** 'shake' while the element with this id is shaking. */
  shakeClass(id: string): string
  stopShake(): void
  /** First miss shakes; the second also reveals the correct answer. */
  miss(id: string): void
  succeed(): void
}

export function useAttempts(onResult: (firstTry: boolean) => void): Attempts {
  const [phase, setPhase] = useState<AttemptPhase>('answering')
  const [misses, setMisses] = useState(0)
  const [shaking, setShaking] = useState<string | null>(null)
  const missesRef = useRef(0)
  const phaseRef = useRef<AttemptPhase>('answering')

  const miss = useCallback((id: string) => {
    if (phaseRef.current !== 'answering') return
    missesRef.current += 1
    setMisses(missesRef.current)
    setShaking(id)
    if (missesRef.current >= 2) {
      phaseRef.current = 'revealed'
      setPhase('revealed')
    }
  }, [])

  const succeed = useCallback(() => {
    if (phaseRef.current === 'done') return
    phaseRef.current = 'done'
    setPhase('done')
    onResult(missesRef.current === 0)
  }, [onResult])

  return {
    phase,
    misses,
    shakeClass: (id) => (shaking === id ? 'shake' : ''),
    stopShake: () => setShaking(null),
    miss,
    succeed,
  }
}
