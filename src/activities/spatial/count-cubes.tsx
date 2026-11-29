import type { Rng } from '../../engine/rng'
import type { Activity, QuestionProps } from '../../engine/types'
import NumberPad, { AnswerBox, useNumberAnswer } from '../../ui/NumberPad'
import './spatial.css'

export interface CubesQ {
  key: string
  /** heights[y][x]; larger x and y are closer to the viewer. */
  heights: number[][]
  color: number
  answer: number
}

/** Top, left and right face shades for each brick colour. */
const SHADES = [
  ['#f0483e', '#c41a14', '#8f120e'],
  ['#3f8be8', '#0055bf', '#003c88'],
  ['#ffe066', '#f2cd37', '#c9a520'],
  ['#4fb35a', '#237841', '#17542d'],
]

const LEVELS = [
  { depth: 1, width: 3, maxHeight: 3, minHeight: 1, minTotal: 2 },
  { depth: 1, width: 3, maxHeight: 3, minHeight: 1, minTotal: 2 },
  { depth: 2, width: 2, maxHeight: 2, minHeight: 0, minTotal: 3 },
  { depth: 3, width: 3, maxHeight: 3, minHeight: 0, minTotal: 6 },
]

function heightMap(rng: Rng, spec: (typeof LEVELS)[number], width: number): number[][] {
  const heights: number[][] = []
  for (let y = 0; y < spec.depth; y++) {
    heights.push([])
    for (let x = 0; x < width; x++) {
      // A column may not be taller than the ones behind it, so every column's top stays visible.
      const limit = Math.min(y > 0 ? heights[y - 1][x] : spec.maxHeight, x > 0 ? heights[y][x - 1] : spec.maxHeight)
      const low = x === 0 && y === 0 ? Math.max(1, limit - 1) : Math.max(spec.minHeight, limit - 2)
      heights[y].push(rng.int(Math.min(low, limit), limit))
    }
  }
  return heights
}

export function generate(level: number, rng: Rng): CubesQ {
  const spec = LEVELS[Math.min(level, 3)]
  const width = level <= 1 ? rng.int(2, 4) : spec.width
  let heights = heightMap(rng, spec, width)
  const total = (h: number[][]) => h.flat().reduce((a, b) => a + b, 0)
  while (total(heights) < spec.minTotal) heights = heightMap(rng, spec, width)
  return {
    key: `cubes:${heights.map((r) => r.join('')).join('/')}`,
    heights,
    color: rng.int(0, 3),
    answer: total(heights),
  }
}

const DX = 26
const DY = 15
const DZ = 30

const project = (x: number, y: number, z: number): [number, number] => [(x - y) * DX, (x + y) * DY - z * DZ]

function face(points: [number, number, number][]): string {
  return points.map(([x, y, z]) => project(x, y, z).map((v) => v.toFixed(1)).join(',')).join(' ')
}

function CubeStack({ heights, color }: { heights: number[][]; color: number }) {
  const cubes: [number, number, number][] = []
  heights.forEach((row, y) => row.forEach((h, x) => {
    for (let z = 0; z < h; z++) cubes.push([x, y, z])
  }))
  cubes.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]))

  const depth = heights.length
  const width = heights[0].length
  const maxH = Math.max(...heights.flat(), 1)
  const xs = [project(0, depth, 0)[0], project(width, 0, 0)[0]]
  const ys = [project(0, 0, maxH)[1], project(width, depth, 0)[1]]
  const pad = 8
  const viewBox = `${xs[0] - pad} ${ys[0] - pad} ${xs[1] - xs[0] + 2 * pad} ${ys[1] - ys[0] + 2 * pad}`
  const [top, left, right] = SHADES[color]
  const stroke = { stroke: 'rgba(0,0,0,0.35)', strokeWidth: 1.2, strokeLinejoin: 'round' as const }

  return (
    <svg className="cubes" viewBox={viewBox} aria-hidden="true">
      {cubes.map(([x, y, z]) => {
        const [sx, sy] = project(x + 0.5, y + 0.5, z + 1)
        return (
          <g key={`${x}-${y}-${z}`}>
            <polygon points={face([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]])} fill={top} {...stroke} />
            <polygon points={face([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]])} fill={left} {...stroke} />
            <polygon points={face([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]])} fill={right} {...stroke} />
            <ellipse cx={sx} cy={sy - 2} rx={DX * 0.42} ry={DY * 0.42} fill={top} {...stroke} />
          </g>
        )
      })}
    </svg>
  )
}

function CountCubes({ question: q, onResult }: QuestionProps<CubesQ>) {
  const state = useNumberAnswer(q.answer, onResult)
  return (
    <div className="activity">
      <div className="prompt">
        <CubeStack heights={q.heights} color={q.color} />
        <div className="equation">
          <AnswerBox state={state} />
        </div>
      </div>
      <NumberPad state={state} />
    </div>
  )
}

const activity: Activity<CubesQ> = {
  id: 'spatial.count-cubes',
  area: 'spatial',
  maxLevel: 3,
  instructionHe: 'כמה קוביות יש במגדל?',
  generate,
  Component: CountCubes,
}

export default activity
