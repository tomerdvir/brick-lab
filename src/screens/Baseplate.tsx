import { useState } from 'react'
import { BASEPLATE_COLS, BASEPLATE_ROWS, tapBaseplate, type ProgressState } from '../engine/progress'
import BrickIcon, { BRICK_COLORS } from '../ui/BrickIcon'
import PaintGrid, { Palette } from '../ui/PaintGrid'
import './Baseplate.css'

interface Props {
  progress: ProgressState
  onProgress: (next: ProgressState) => void
  onHome: () => void
}

export default function Baseplate({ progress, onProgress, onHome }: Props) {
  const [selected, setSelected] = useState(0)
  const [outOfBricks, setOutOfBricks] = useState(0)

  const tap = (i: number) => {
    const next = tapBaseplate(progress, i, selected)
    if (next) onProgress(next)
    else if (progress.bricks === 0) setOutOfBricks((n) => n + 1)
  }

  return (
    <div className="screen baseplate-screen">
      <header className="baseplate-bar">
        <button className="icon-btn" onClick={onHome} aria-label="home">
          🏠
        </button>
        <div
          key={outOfBricks}
          className={`brick-count ${outOfBricks > 0 ? 'shake' : ''} ${progress.bricks === 0 ? 'none' : ''}`}
        >
          <BrickIcon size={36} />
          <span className="ltr">{progress.bricks}</span>
        </div>
      </header>
      <PaintGrid
        className="baseplate"
        rows={BASEPLATE_ROWS}
        cols={BASEPLATE_COLS}
        cells={progress.baseplate}
        colors={BRICK_COLORS}
        emptyColor="#5cae5a"
        onTap={tap}
      />
      <Palette colors={BRICK_COLORS} selected={selected} onSelect={setSelected} />
    </div>
  )
}
