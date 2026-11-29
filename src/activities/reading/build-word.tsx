import { useState } from 'react'
import { splitTiles } from '../../data/hebrew'
import { WORDS } from '../../data/words'
import type { Rng } from '../../engine/rng'
import { speak } from '../../engine/speech'
import type { Activity, QuestionProps } from '../../engine/types'
import SpeakerButton from '../../ui/SpeakerButton'
import { useAttempts } from '../../ui/useAttempts'
import './reading.css'

export interface BuildWordQ {
  key: string
  word: string
  emoji: string
  /** Tiles in reading order (right to left). */
  tiles: string[]
  /** Shuffled tiles to tap, including one extra wrong tile from level 3. */
  pool: string[]
}

function fitsLevel(tileCount: number, level: number): boolean {
  if (level <= 1) return tileCount >= 2 && tileCount <= 3
  if (level === 2) return tileCount === 4
  return tileCount >= 5
}

export function generate(level: number, rng: Rng): BuildWordQ {
  const candidates = WORDS.filter((w) => fitsLevel(splitTiles(w.he).length, level))
  const target = rng.pick(candidates)
  const tiles = splitTiles(target.he)
  const pieces = [...tiles]
  if (level >= 3) {
    const foreign = WORDS.flatMap((w) => splitTiles(w.he)).filter((t) => !tiles.includes(t))
    pieces.push(rng.pick(foreign))
  }
  let pool = rng.shuffle(pieces)
  for (let i = 0; i < 10 && pool.join('') === tiles.join(''); i++) pool = rng.shuffle(pieces)
  return { key: `build:${target.he}`, word: target.he, emoji: target.emoji, tiles, pool }
}

function BuildWord({ question: q, onResult }: QuestionProps<BuildWordQ>) {
  const attempts = useAttempts(onResult)
  const [used, setUsed] = useState<boolean[]>(() => q.pool.map(() => false))
  // Only correct tiles are ever marked used, so the count is the number of filled slots.
  const placed = used.filter(Boolean).length
  const next = q.tiles[placed]
  const done = attempts.phase === 'done'
  const hintIndex =
    attempts.phase === 'revealed' ? q.pool.findIndex((t, i) => !used[i] && t === next) : -1

  const tap = (i: number) => {
    if (done || used[i]) return
    if (q.pool[i] !== next) {
      attempts.miss(`tile${i}`)
      return
    }
    const nextUsed = used.map((u, j) => u || j === i)
    setUsed(nextUsed)
    if (placed + 1 === q.tiles.length) {
      speak(q.word)
      attempts.succeed()
    }
  }

  return (
    <div className="activity">
      <div className="prompt">
        <div className="build-picture">
          <span className="big-emoji">{q.emoji}</span>
          <SpeakerButton text={q.word} />
        </div>
        {done ? (
          <div className="read-word he-word built-word correct">{q.word}</div>
        ) : (
          <div className="slots">
            {q.tiles.map((t, i) => (
              <span key={i} className={`slot he-word ${i < placed ? 'filled' : ''}`}>
                {i < placed ? t : ''}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="tile-pool">
        {q.pool.map((t, i) => (
          <button
            key={i}
            className={`tile he-word ${attempts.shakeClass(`tile${i}`)} ${i === hintIndex ? 'reveal' : ''}`}
            disabled={used[i]}
            onClick={() => tap(i)}
            onAnimationEnd={attempts.stopShake}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

const activity: Activity<BuildWordQ> = {
  id: 'reading.build-word',
  area: 'reading',
  maxLevel: 3,
  instructionHe: 'בנה את המילה מהאותיות',
  generate,
  Component: BuildWord,
}

export default activity
