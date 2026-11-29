import { useState } from 'react'
import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import ChoiceGrid from '../../ui/ChoiceGrid'
import Shape, { COLOR_NAMES, SHAPES, shapeKey, type ShapeSpec } from '../../ui/Shape'
import { buildOptions } from './options'
import './patterns.css'

export interface MatrixQ {
  key: string
  size: 2 | 3
  /** Row-major; the last cell is the hidden answer. */
  cells: ShapeSpec[]
  answer: ShapeSpec
  options: ShapeSpec[]
}

export function generate(level: number, rng: Rng): MatrixQ {
  const size = level <= 1 ? 2 : 3
  const shapes = rng.shuffle(SHAPES).slice(0, size)
  const colors = rng.shuffle(COLOR_NAMES).slice(0, size)
  const counts = rng.shuffle([1, 2, 3])

  const cellAt = (r: number, c: number): ShapeSpec => {
    if (level <= 2) return { shape: shapes[r], color: colors[c] }
    if (level === 3) return { shape: shapes[r], color: colors[r], count: counts[c] }
    return { shape: shapes[r], color: colors[c], count: counts[(r + c) % 3] }
  }

  const cells: ShapeSpec[] = []
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) cells.push(cellAt(r, c))
  const answer = cells[cells.length - 1]

  const candidates: ShapeSpec[] = rng.shuffle([
    ...shapes.map((shape) => ({ ...answer, shape })),
    ...colors.map((color) => ({ ...answer, color })),
    ...(level >= 3 ? [1, 2, 3].map((count) => ({ ...answer, count })) : []),
  ])
  candidates.push(...rng.shuffle(cells), ...SHAPES.map((shape) => ({ ...answer, shape })))
  const options = buildOptions(answer, candidates, rng)

  return { key: `matrix:${cells.map(shapeKey).join(',')}`, size, cells, answer, options }
}

function Matrix({ question: q, onResult }: QuestionProps<MatrixQ>) {
  const [solved, setSolved] = useState(false)
  const last = q.cells.length - 1
  return (
    <div className="activity">
      <div className="prompt">
        <div className={`matrix ltr matrix-${q.size}`}>
          {q.cells.map((cell, i) =>
            i === last && !solved ? (
              <div key={i} className="matrix-cell pattern-blank">
                ?
              </div>
            ) : (
              <div key={i} className={`matrix-cell ${i === last ? 'solved' : ''}`}>
                <Shape spec={cell} />
              </div>
            ),
          )}
        </div>
      </div>
      <ChoiceGrid
        className="shape-choices"
        choices={q.options.map((o) => ({ id: shapeKey(o), content: <Shape spec={o} /> }))}
        correctId={shapeKey(q.answer)}
        columns={4}
        onCorrect={() => setSolved(true)}
        onResult={onResult}
      />
    </div>
  )
}

const activity: Activity<MatrixQ> = {
  id: 'patterns.matrix',
  area: 'patterns',
  maxLevel: 4,
  instructionHe: 'מה חסר בטבלה?',
  generate,
  Component: Matrix,
}

export default activity
