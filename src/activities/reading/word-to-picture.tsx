import { firstLetter } from '../../data/hebrew'
import { WORDS, wordsInTiers } from '../../data/words'
import type { Rng } from '../../engine/rng'
import { speak } from '../../engine/speech'
import type { Activity, QuestionProps } from '../../engine/types'
import ChoiceGrid from '../../ui/ChoiceGrid'
import { pickDistractors } from './distractors'
import './reading.css'

export interface WordToPictureQ {
  key: string
  word: string
  /** The emoji that matches the word. */
  answer: string
  options: string[]
}

export function generate(level: number, rng: Rng): WordToPictureQ {
  const targets = level <= 1 ? wordsInTiers(1) : level === 2 ? wordsInTiers(1, 2) : wordsInTiers(3)
  const target = rng.pick(targets)
  const sameFirst = level >= 2 ? (w: { he: string }) => firstLetter(w.he) === firstLetter(target.he) : undefined
  const distractors = pickDistractors(target, WORDS, 3, rng, sameFirst)
  return {
    key: `w2p:${target.he}`,
    word: target.he,
    answer: target.emoji,
    options: rng.shuffle([target, ...distractors].map((w) => w.emoji)),
  }
}

function WordToPicture({ question: q, onResult }: QuestionProps<WordToPictureQ>) {
  return (
    <div className="activity">
      <div className="prompt">
        <div className="read-word he-word">{q.word}</div>
      </div>
      <ChoiceGrid
        choices={q.options.map((e) => ({ id: e, content: <span className="emoji-choice">{e}</span> }))}
        correctId={q.answer}
        columns={2}
        onCorrect={() => speak(q.word)}
        onResult={onResult}
      />
    </div>
  )
}

const activity: Activity<WordToPictureQ> = {
  id: 'reading.word-to-picture',
  area: 'reading',
  maxLevel: 3,
  instructionHe: 'קרא את המילה ובחר את התמונה',
  generate,
  Component: WordToPicture,
}

export default activity
