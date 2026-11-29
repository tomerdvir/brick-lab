import { EMPTY } from '../../engine/progress'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import PaintGrid, { Palette } from '../../ui/PaintGrid'
import { PAINT_COLORS, randomFill, usePaintTask } from './paint'
import './spatial.css'

export type Axis = 'vertical' | 'horizontal'

export interface MirrorQ {
  key: string
  rows: number
  cols: number
  colors: number
  axis: Axis
  /** The starting grid: the given half filled in, the other half empty. */
  given: number[]
  /** The finished, symmetric grid. */
  target: number[]
  /** True for cells in the given (locked) half. */
  locked: boolean[]
}

const LEVELS = [
  { rows: 4, cols: 4, colors: 1, axis: 'vertical' },
  { rows: 4, cols: 4, colors: 1, axis: 'vertical' },
  { rows: 4, cols: 6, colors: 2, axis: 'vertical' },
  { rows: 6, cols: 6, colors: 3, axis: 'vertical' },
  { rows: 6, cols: 6, colors: 3, axis: 'horizontal' },
] as const

export function mirrorIndex(i: number, rows: number, cols: number, axis: Axis): number {
  const r = Math.floor(i / cols)
  const c = i % cols
  return axis === 'vertical' ? r * cols + (cols - 1 - c) : (rows - 1 - r) * cols + c
}

export function generate(level: number, rng: Rng): MirrorQ {
  const { rows, cols, colors, axis } = LEVELS[Math.min(level, 4)]
  const firstHalf = rng.chance(0.5)
  const inGiven = (i: number) => {
    const r = Math.floor(i / cols)
    const c = i % cols
    const inFirst = axis === 'vertical' ? c < cols / 2 : r < rows / 2
    return inFirst === firstHalf
  }
  const all = Array.from({ length: rows * cols }, (_, i) => i)
  const givenCells = all.filter(inGiven)
  const fill = randomFill(rng, givenCells.length, colors, rng.int(40, 60) / 100)

  const given = new Array(rows * cols).fill(EMPTY)
  givenCells.forEach((cell, k) => (given[cell] = fill[k]))
  const target = all.map((i) => (inGiven(i) ? given[i] : given[mirrorIndex(i, rows, cols, axis)]))

  return {
    key: `mirror:${rows}x${cols}:${axis}:${given.join('')}`,
    rows,
    cols,
    colors,
    axis,
    given,
    target,
    locked: all.map(inGiven),
  }
}

function Mirror({ question: q, onResult }: QuestionProps<MirrorQ>) {
  const palette = PAINT_COLORS.slice(0, q.colors)
  const task = usePaintTask(q.given, q.target, onResult)
  return (
    <div className="activity">
      <div className="prompt">
        <PaintGrid
          className={`mirror-work ${task.done ? 'correct' : ''}`}
          rows={q.rows}
          cols={q.cols}
          cells={task.cells}
          colors={palette}
          onTap={task.paint}
          isLocked={(i) => q.locked[i]}
          mirror={q.axis}
        />
      </div>
      <Palette colors={palette} selected={task.selected} onSelect={task.setSelected} />
    </div>
  )
}

const activity: Activity<MirrorQ> = {
  id: 'spatial.mirror',
  area: 'spatial',
  maxLevel: 4,
  instructionHe: 'השלם את הצד השני כמו במראה',
  generate,
  Component: Mirror,
}

export default activity
