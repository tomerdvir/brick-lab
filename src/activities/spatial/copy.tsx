import { useEffect, useState } from 'react'
import { EMPTY } from '../../engine/progress'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import PaintGrid, { Palette } from '../../ui/PaintGrid'
import { PAINT_COLORS, randomFill, usePaintTask } from './paint'
import './spatial.css'

export interface CopyQ {
  key: string
  size: number
  colors: number
  target: number[]
  /** From level 4 the target hides after this long; a peek button shows it again. */
  hideAfterMs?: number
}

const LEVELS = [
  { size: 3, colors: 2 },
  { size: 3, colors: 2 },
  { size: 4, colors: 3 },
  { size: 5, colors: 4 },
  { size: 5, colors: 4 },
]

const HIDE_AFTER_MS = 5000
const PEEK_MS = 2000

export function generate(level: number, rng: Rng): CopyQ {
  const { size, colors } = LEVELS[Math.min(level, 4)]
  const target = randomFill(rng, size * size, colors, rng.int(40, 60) / 100)
  return {
    key: `copy:${size}:${target.join('')}`,
    size,
    colors,
    target,
    hideAfterMs: level >= 4 ? HIDE_AFTER_MS : undefined,
  }
}

function Copy({ question: q, onResult }: QuestionProps<CopyQ>) {
  const palette = PAINT_COLORS.slice(0, q.colors)
  const task = usePaintTask(new Array(q.target.length).fill(EMPTY), q.target, onResult)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (!q.hideAfterMs) return
    const t = setTimeout(() => setHidden(true), q.hideAfterMs)
    return () => clearTimeout(t)
  }, [q.hideAfterMs])

  const peek = () => {
    setHidden(false)
    setTimeout(() => setHidden(true), PEEK_MS)
  }

  return (
    <div className="activity">
      <div className="prompt copy-layout">
        <div className="copy-target">
          {hidden && !task.done ? (
            <button className="peek-btn" onClick={peek} aria-label="peek">
              👀
            </button>
          ) : (
            <PaintGrid rows={q.size} cols={q.size} cells={q.target} colors={palette} />
          )}
        </div>
        <PaintGrid
          className={`copy-work ${task.done ? 'correct' : ''}`}
          rows={q.size}
          cols={q.size}
          cells={task.cells}
          colors={palette}
          onTap={task.paint}
        />
      </div>
      <Palette colors={palette} selected={task.selected} onSelect={task.setSelected} />
    </div>
  )
}

const activity: Activity<CopyQ> = {
  id: 'spatial.copy',
  area: 'spatial',
  maxLevel: 4,
  instructionHe: 'בנה בדיוק כמו בתמונה הקטנה',
  generate,
  Component: Copy,
}

export default activity
