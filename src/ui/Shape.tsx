export const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'] as const
export type ShapeKind = (typeof SHAPES)[number] | 'arrow'

export const COLORS = {
  red: '#e53935',
  blue: '#1e6fd9',
  yellow: '#fbc02d',
  green: '#2e9d4f',
  purple: '#8e44ad',
  orange: '#f57c00',
} as const
export type ColorName = keyof typeof COLORS
export const COLOR_NAMES = Object.keys(COLORS) as ColorName[]

export interface ShapeSpec {
  shape: ShapeKind
  color: ColorName
  /** 1 (smallest) to 5 (full size). Defaults to 5. */
  size?: number
  /** Degrees clockwise. */
  rotation?: number
  /** How many copies to draw. Defaults to 1. */
  count?: number
}

export function shapeKey(s: ShapeSpec): string {
  return `${s.shape}/${s.color}/${s.size ?? 5}/${s.rotation ?? 0}/${s.count ?? 1}`
}

function starPoints(): string {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 44 : 19
    const a = (Math.PI / 5) * i - Math.PI / 2
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(53 + r * Math.sin(a)).toFixed(1)}`)
  }
  return pts.join(' ')
}
const STAR = starPoints()

function Outline({ shape, fill }: { shape: ShapeKind; fill: string }) {
  const common = { fill, stroke: 'rgba(0,0,0,0.3)', strokeWidth: 3, strokeLinejoin: 'round' as const }
  switch (shape) {
    case 'circle':
      return <circle cx="50" cy="50" r="40" {...common} />
    case 'square':
      return <rect x="12" y="12" width="76" height="76" rx="8" {...common} />
    case 'triangle':
      return <polygon points="50,10 91,86 9,86" {...common} />
    case 'diamond':
      return <polygon points="50,6 90,50 50,94 10,50" {...common} />
    case 'star':
      return <polygon points={STAR} {...common} />
    case 'heart':
      return (
        <path
          d="M50 88 C 22 66, 6 48, 16 28 C 26 10, 46 14, 50 30 C 54 14, 74 10, 84 28 C 94 48, 78 66, 50 88 Z"
          {...common}
        />
      )
    case 'arrow':
      return <polygon points="50,6 90,48 64,48 64,94 36,94 36,48 10,48" {...common} />
  }
}

/** Centres for counted shapes, so every copy is the same size whatever the count. */
const COUNT_LAYOUT: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [27, 50],
    [73, 50],
  ],
  3: [
    [27, 29],
    [73, 29],
    [50, 73],
  ],
}

export default function Shape({ spec }: { spec: ShapeSpec }) {
  const scale = 0.4 + 0.12 * (spec.size ?? 5)
  const one = (
    <g transform={`rotate(${spec.rotation ?? 0} 50 50) translate(50 50) scale(${scale}) translate(-50 -50)`}>
      <Outline shape={spec.shape} fill={COLORS[spec.color]} />
    </g>
  )
  return (
    <svg viewBox="0 0 100 100" className="shape" aria-hidden="true">
      {spec.count === undefined
        ? one
        : COUNT_LAYOUT[spec.count].map(([cx, cy], i) => (
            <g key={i} transform={`translate(${cx} ${cy}) scale(0.44) translate(-50 -50)`}>
              {one}
            </g>
          ))}
    </svg>
  )
}
