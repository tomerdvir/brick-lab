import { firstLetter, splitTiles } from '../../data/hebrew'
import { WORDS, wordsInTiers, type Word } from '../../data/words'
import type { Rng } from '../../engine/rng'
import { speak } from '../../engine/speech'
import type { Activity, QuestionProps } from '../../engine/types'
import ChoiceGrid from '../../ui/ChoiceGrid'
import { pickDistractors } from './distractors'
import './reading.css'

export interface PictureToWordQ {
  key: string
  emoji: string
  answer: string
  options: string[]
}

export function generate(level: number, rng: Rng): PictureToWordQ {
  const targets = level >= 3 ? wordsInTiers(3) : wordsInTiers(1, 2)
  const target = rng.pick(targets)
  const looksAlike = (w: Word) =>
    firstLetter(w.he) === firstLetter(target.he) || splitTiles(w.he).length === splitTiles(target.he).length

  let distractors: Word[]
  if (level <= 1) {
    const differentFirst = (w: Word, picked: readonly Word[]) =>
      ![target, ...picked].some((p) => firstLetter(p.he) === firstLetter(w.he))
    distractors = pickDistractors(target, wordsInTiers(1, 2), 2, rng, undefined, differentFirst)
  } else if (level === 2) {
    distractors = pickDistractors(target, WORDS, 2, rng, looksAlike)
  } else {
    distractors = pickDistractors(target, wordsInTiers(3), 3, rng, looksAlike)
  }

  return {
    key: `p2w:${target.he}:${level}`,
    emoji: target.emoji,
    answer: target.he,
    options: rng.shuffle([target, ...distractors].map((w) => w.he)),
  }
}

function PictureToWord({ question: q, onResult }: QuestionProps<PictureToWordQ>) {
  return (
    <div className="activity">
      <div className="prompt">
        <div className="big-emoji">{q.emoji}</div>
      </div>
      <ChoiceGrid
        className="word-choices"
        choices={q.options.map((w) => ({ id: w, content: <span className="he-word">{w}</span> }))}
        correctId={q.answer}
        columns={1}
        onCorrect={() => speak(q.answer)}
        onResult={onResult}
      />
    </div>
  )
}

const activity: Activity<PictureToWordQ> = {
  id: 'reading.picture-to-word',
  area: 'reading',
  maxLevel: 3,
  instructionHe: 'איזו מילה מתאימה לתמונה?',
  generate,
  Component: PictureToWord,
}

export default activity
