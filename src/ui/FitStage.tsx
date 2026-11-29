import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/** Shrinks its content (never enlarges it) so a question always fits the screen without scrolling. */
export default function FitStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 1, shift: 0 })

  useLayoutEffect(() => {
    const stage = stageRef.current
    const inner = innerRef.current
    if (!stage || !inner) return
    const measure = () => {
      const width = stage.clientWidth
      const scale = Math.min(1, stage.clientHeight / inner.scrollHeight, width / inner.scrollWidth)
      setFit({ scale, shift: ((1 - scale) * width) / 2 })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={stageRef} className="fit-stage">
      <div
        ref={innerRef}
        className="fit-inner"
        style={{ transform: `translateX(${fit.shift}px) scale(${fit.scale})` }}
      >
        {children}
      </div>
    </div>
  )
}
