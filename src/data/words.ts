export interface Word {
  he: string
  en: string
  emoji: string
  tier: 1 | 2 | 3
  /** false for words added after the parent-checked seed list. */
  reviewed?: false
}

export const WORDS: readonly Word[] = [
  { he: 'דָּג', en: 'fish', emoji: '🐟', tier: 1 },
  { he: 'סוּס', en: 'horse', emoji: '🐎', tier: 1 },
  { he: 'פִּיל', en: 'elephant', emoji: '🐘', tier: 1 },
  { he: 'קוֹף', en: 'monkey', emoji: '🐒', tier: 1 },
  { he: 'דֹּב', en: 'bear', emoji: '🐻', tier: 1 },
  { he: 'צָב', en: 'turtle', emoji: '🐢', tier: 1 },
  { he: 'עֵץ', en: 'tree', emoji: '🌳', tier: 1 },
  { he: 'יָד', en: 'hand', emoji: '✋', tier: 1 },
  { he: 'אַף', en: 'nose', emoji: '👃', tier: 1 },
  { he: 'פֶּה', en: 'mouth', emoji: '👄', tier: 1 },
  { he: 'לֵב', en: 'heart', emoji: '❤️', tier: 1 },
  { he: 'אֵשׁ', en: 'fire', emoji: '🔥', tier: 1 },
  { he: 'הַר', en: 'mountain', emoji: '⛰️', tier: 1 },
  { he: 'יָם', en: 'sea', emoji: '🌊', tier: 1 },
  { he: 'תּוּת', en: 'strawberry', emoji: '🍓', tier: 1 },
  { he: 'בַּיִת', en: 'house', emoji: '🏠', tier: 1 },

  { he: 'כֶּלֶב', en: 'dog', emoji: '🐕', tier: 2 },
  { he: 'חָתוּל', en: 'cat', emoji: '🐈', tier: 2 },
  { he: 'פָּרָה', en: 'cow', emoji: '🐄', tier: 2 },
  { he: 'נָחָשׁ', en: 'snake', emoji: '🐍', tier: 2 },
  { he: 'פֶּרַח', en: 'flower', emoji: '🌷', tier: 2 },
  { he: 'שֶׁמֶשׁ', en: 'sun', emoji: '☀️', tier: 2 },
  { he: 'יָרֵחַ', en: 'moon', emoji: '🌙', tier: 2 },
  { he: 'כּוֹכָב', en: 'star', emoji: '⭐', tier: 2 },
  { he: 'עָנָן', en: 'cloud', emoji: '☁️', tier: 2 },
  { he: 'גֶּשֶׁם', en: 'rain', emoji: '🌧️', tier: 2 },
  { he: 'דֶּלֶת', en: 'door', emoji: '🚪', tier: 2 },
  { he: 'מִטָּה', en: 'bed', emoji: '🛏️', tier: 2 },
  { he: 'כִּסֵּא', en: 'chair', emoji: '🪑', tier: 2 },
  { he: 'סֵפֶר', en: 'book', emoji: '📖', tier: 2 },
  { he: 'כַּדּוּר', en: 'ball', emoji: '⚽', tier: 2 },
  { he: 'מָטוֹס', en: 'airplane', emoji: '✈️', tier: 2 },
  { he: 'לֶחֶם', en: 'bread', emoji: '🍞', tier: 2 },
  { he: 'בֵּיצָה', en: 'egg', emoji: '🥚', tier: 2 },
  { he: 'עוּגָה', en: 'cake', emoji: '🎂', tier: 2 },
  { he: 'בָּלוֹן', en: 'balloon', emoji: '🎈', tier: 2 },
  { he: 'שָׁעוֹן', en: 'clock', emoji: '⏰', tier: 2 },
  { he: 'כּוֹבַע', en: 'hat', emoji: '👒', tier: 2 },
  { he: 'נַעַל', en: 'shoe', emoji: '👟', tier: 2 },
  { he: 'גֶּזֶר', en: 'carrot', emoji: '🥕', tier: 2 },
  { he: 'גָּמָל', en: 'camel', emoji: '🐪', tier: 2 },
  { he: 'מַיִם', en: 'water', emoji: '💧', tier: 2 },
  { he: 'רֶגֶל', en: 'foot', emoji: '🦶', tier: 2 },
  { he: 'עַיִן', en: 'eye', emoji: '👁️', tier: 2 },

  { he: 'אַרְיֵה', en: 'lion', emoji: '🦁', tier: 3 },
  { he: 'צִפּוֹר', en: 'bird', emoji: '🐦', tier: 3 },
  { he: 'דְּבוֹרָה', en: 'bee', emoji: '🐝', tier: 3 },
  { he: 'פַּרְפַּר', en: 'butterfly', emoji: '🦋', tier: 3 },
  { he: 'תַּפּוּחַ', en: 'apple', emoji: '🍎', tier: 3 },
  { he: 'בָּנָנָה', en: 'banana', emoji: '🍌', tier: 3 },
  { he: 'מְכוֹנִית', en: 'car', emoji: '🚗', tier: 3 },
  { he: 'רַכֶּבֶת', en: 'train', emoji: '🚂', tier: 3 },
  { he: 'אֳנִיָּה', en: 'ship', emoji: '🚢', tier: 3 },
  { he: 'אוֹפַנַּיִם', en: 'bicycle', emoji: '🚲', tier: 3 },
  { he: 'גְּבִינָה', en: 'cheese', emoji: '🧀', tier: 3 },
  { he: 'גְּלִידָה', en: 'ice cream', emoji: '🍦', tier: 3 },
  { he: 'מַתָּנָה', en: 'gift', emoji: '🎁', tier: 3 },
  { he: 'מַפְתֵּחַ', en: 'key', emoji: '🔑', tier: 3 },
  { he: 'אֲבַטִּיחַ', en: 'watermelon', emoji: '🍉', tier: 3 },
  { he: 'עֲנָבִים', en: 'grapes', emoji: '🍇', tier: 3 },
  { he: 'צְפַרְדֵּעַ', en: 'frog', emoji: '🐸', tier: 3 },
  { he: 'תַּרְנְגוֹל', en: 'rooster', emoji: '🐓', tier: 3 },
  { he: 'אַרְנָב', en: 'rabbit', emoji: '🐇', tier: 3 },
  { he: 'עַכְבָּר', en: 'mouse', emoji: '🐁', tier: 3 },
  { he: 'לִוְיָתָן', en: 'whale', emoji: '🐋', tier: 3 },
  { he: 'תַּנִּין', en: 'crocodile', emoji: '🐊', tier: 3 },
  { he: 'אוֹטוֹבּוּס', en: 'bus', emoji: '🚌', tier: 3 },
  { he: 'רוֹבּוֹט', en: 'robot', emoji: '🤖', tier: 3 },
  { he: 'פִּיצָה', en: 'pizza', emoji: '🍕', tier: 3 },
  { he: 'לִימוֹן', en: 'lemon', emoji: '🍋', tier: 3 },
]

export function wordsInTiers(...tiers: number[]): Word[] {
  return WORDS.filter((w) => tiers.includes(w.tier))
}
