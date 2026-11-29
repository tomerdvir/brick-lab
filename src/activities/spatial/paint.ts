import { useState } from 'react'
import { EMPTY } from '../../engine/progress'
import type { Rng } from '../../engine/rng'
import { BRICK_COLORS } from '../../ui/BrickIcon'

/** Red, blue, yellow, green: the bricks that read well on the light empty cells. */
export const PAINT_COLORS = BRICK_COLORS.slice(0, 4)

/** One mis-tap is forgiven when deciding whether a paint task counts as first try. */
export const ALLOWED_SLIPS = 1

/**
 * Fills the given cells at roughly `density`, using every colour at least once.
 * Needs at least `colors` cells.
 */
export function randomFill(rng: Rng, cellCount: number, colors: number, density: number): number[] {
  const cells = new Array(cellCount).fill(EMPTY)
  const order = rng.shuffle(Array.from({ length: cellCount }, (_, i) => i))
  const filled = Math.max(colors, Math.min(cellCount, Math.round(cellCount * density)))
  order.slice(0, filled).forEach((cell, i) => {
    cells[cell] = i < colors ? i : rng.int(0, colors - 1)
  })
  return cells
}

/** Paint-by-tap state: complete when `cells` matches `target` in every paintable cell. */
export function usePaintTask(start: readonly number[], target: readonly number[], onResult: (firstTry: boolean) => void) {
  const [cells, setCells] = useState<number[]>(() => [...start])
  const [selected, setSelected] = useState(0)
  const [slips, setSlips] = useState(0)
  const [done, setDone] = useState(false)

  const paint = (i: number) => {
    if (done) return
    const value = cells[i] === selected ? EMPTY : selected
    const next = cells.map((c, j) => (j === i ? value : c))
    const slip = value !== EMPTY && value !== target[i]
    const totalSlips = slips + (slip ? 1 : 0)
    setSlips(totalSlips)
    setCells(next)
    if (next.every((c, j) => c === target[j])) {
      setDone(true)
      onResult(totalSlips <= ALLOWED_SLIPS)
    }
  }

  return { cells, selected, setSelected, paint, done }
}
