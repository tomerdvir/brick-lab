export interface Sentence {
  he: string
  isTrue: boolean
  /** 1 for up to 3 words, 2 for longer. */
  level: 1 | 2
  /** false for sentences added after the parent-checked seed list. */
  reviewed?: false
}

export const SENTENCES: readonly Sentence[] = [
  { he: 'הַשֶּׁמֶשׁ חַמָּה', isTrue: true, level: 1 },
  { he: 'הַגְּלִידָה קָרָה', isTrue: true, level: 1 },
  { he: 'דָּג גָּר בַּמַּיִם', isTrue: true, level: 1 },
  { he: 'לְצִפּוֹר יֵשׁ כְּנָפַיִם', isTrue: true, level: 1 },
  { he: 'לַמְּכוֹנִית יֵשׁ גַּלְגַּלִּים', isTrue: true, level: 1 },
  { he: 'פָּרָה נוֹתֶנֶת חָלָב', isTrue: true, level: 1 },
  { he: 'הָאֵשׁ קָרָה', isTrue: false, level: 1 },
  { he: 'חָתוּל יָכוֹל לָעוּף', isTrue: false, level: 1 },
  { he: 'לְדָג יֵשׁ רַגְלַיִם', isTrue: false, level: 1 },
  { he: 'הַפִּיל קָטָן מֵהָעַכְבָּר', isTrue: false, level: 1 },
  { he: 'אַרְיֵה אוֹמֵר מִיאוּ', isTrue: false, level: 1 },

  { he: 'הַדֹּב אוֹהֵב דְּבַשׁ', isTrue: true, level: 1, reviewed: false },
  { he: 'הַקּוֹף אוֹכֵל בָּנָנָה', isTrue: true, level: 1, reviewed: false },
  { he: 'הַסּוּס אוֹמֵר מוּ', isTrue: false, level: 1, reviewed: false },
  { he: 'הַשֶּׁלֶג שָׁחוֹר', isTrue: false, level: 1, reviewed: false },

  { he: 'הַכֶּלֶב אוֹמֵר הַב הַב', isTrue: true, level: 2, reviewed: false },
  { he: 'בַּלַּיְלָה רוֹאִים אֶת הַיָּרֵחַ', isTrue: true, level: 2, reviewed: false },
  { he: 'לַפִּיל יֵשׁ אַף אָרֹךְ', isTrue: true, level: 2, reviewed: false },
  { he: 'לַכֶּלֶב יֵשׁ אַרְבַּע רַגְלַיִם', isTrue: true, level: 2, reviewed: false },
  { he: 'הַדָּג הַקָּטָן שׂוֹחֶה בַּיָּם', isTrue: true, level: 2, reviewed: false },
  { he: 'הַשֶּׁמֶשׁ זוֹרַחַת רַק בַּלַּיְלָה', isTrue: false, level: 2, reviewed: false },
  { he: 'לַצָּב יֵשׁ כְּנָפַיִם גְּדוֹלוֹת', isTrue: false, level: 2, reviewed: false },
  { he: 'הַפָּרָה אוֹמֶרֶת הַב הַב', isTrue: false, level: 2, reviewed: false },
  { he: 'דָּגִים גָּרִים עַל הָעֵץ', isTrue: false, level: 2, reviewed: false },
  { he: 'הַשֶּׁלֶג חַם כְּמוֹ אֵשׁ', isTrue: false, level: 2, reviewed: false },
]
