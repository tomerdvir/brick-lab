import type { CSSProperties } from 'react'
import { EMPTY } from '../engine/progress'
import './PaintGrid.css'

interface Props {
  rows: number
  cols: number
  /** Row-major colour indexes into `colors`, or EMPTY. */
  cells: readonly number[]
  colors: readonly string[]
  onTap?: (index: number) => void
  /** Cells that can't be tapped (drawn slightly faded). */
  isLocked?: (index: number) => boolean
  emptyColor?: string
  mirror?: 'vertical' | 'horizontal'
  className?: string
}

export default function PaintGrid({
  rows,
  cols,
  cells,
  colors,
  onTap,
  isLocked,
  emptyColor = '#ece4cf',
  mirror,
  className,
}: Props) {
  return (
    <div
      className={`paint-grid ltr ${className ?? ''}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, aspectRatio: `${cols} / ${rows}`, ['--empty' as string]: emptyColor }}
    >
      {cells.map((c, i) => {
        const style = { ['--c' as string]: c === EMPTY ? emptyColor : colors[c] } as CSSProperties
        const locked = isLocked?.(i) ?? false
        const cls = `paint-cell ${c === EMPTY ? 'empty' : ''} ${locked ? 'locked' : ''}`
        return onTap && !locked ? (
          <button key={i} className={cls} style={style} onClick={() => onTap(i)} aria-label={`cell ${i}`} />
        ) : (
          <div key={i} className={cls} style={style} />
        )
      })}
      {mirror && <div className={`mirror-line mirror-${mirror}`} />}
    </div>
  )
}

export function Palette({
  colors,
  selected,
  onSelect,
  eraser = true,
}: {
  colors: readonly string[]
  selected: number
  onSelect: (index: number) => void
  eraser?: boolean
}) {
  return (
    <div className="palette">
      {colors.map((color, i) => (
        <button
          key={i}
          className={`palette-swatch ${selected === i ? 'selected' : ''}`}
          style={{ ['--c' as string]: color } as CSSProperties}
          onClick={() => onSelect(i)}
          aria-label={`colour ${i}`}
        />
      ))}
      {eraser && (
        <button
          className={`palette-swatch palette-eraser ${selected === EMPTY ? 'selected' : ''}`}
          onClick={() => onSelect(EMPTY)}
          aria-label="eraser"
        >
          🧽
        </button>
      )}
    </div>
  )
}
