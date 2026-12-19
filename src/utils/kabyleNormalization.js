// Kabyle (Latin) orthography helpers. Special letters are written as \u escapes so that
// editors can never silently store them in a decomposed form.
export const SPECIAL_LETTERS = {
  epsilon: '\u025b', // ɛ
  gamma: '\u0263', // ɣ
  cCaron: '\u010d', // č
  dDot: '\u1e0d', // ḍ
  gCaron: '\u01e7', // ǧ
  hDot: '\u1e25', // ḥ
  rDot: '\u1e5b', // ṛ
  sDot: '\u1e63', // ṣ
  tDot: '\u1e6d', // ṭ
  zDot: '\u1e93', // ẓ
};
const S = SPECIAL_LETTERS;

export const KABYLE_ALPHABET = new Set([...'abcdefghijklmnopqrstuvwxyz', ...Object.values(S)]);

/** Keyboard layout: ENTER / DELETE are placeholders handled by Keyboard.jsx. */
export const KEYBOARD_ROWS = [
  [...'qwertyuiop'],
  [...'asdfghjklm'],
  ['enter', ...'zxcvbn', 'delete'],
  [S.epsilon, S.gamma, S.cCaron, S.dDot, S.gCaron, S.hDot, S.rDot, S.sDot, S.tDot, S.zDot],
];

/** Physical-keyboard compose method: type "." and then one of these keys. */
export const COMPOSE_MAP = {
  e: S.epsilon, g: S.gamma, c: S.cCaron, d: S.dDot, j: S.gCaron,
  h: S.hDot, r: S.rDot, s: S.sDot, t: S.tDot, z: S.zDot,
};

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('und', { granularity: 'grapheme' }) : null;

/** NFC + lowercase + Greek look-alikes (ε, γ) mapped to Kabyle ɛ, ɣ. */
export function normalizeWord(text) {
  return String(text ?? '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\u03b5/g, S.epsilon)
    .replace(/\u03b3/g, S.gamma)
    .normalize('NFC');
}

/** Split into user-perceived letters. Never use .length on Kabyle text. */
export function splitLetters(text) {
  const normalized = String(text ?? '').normalize('NFC');
  return segmenter ? Array.from(segmenter.segment(normalized), (s) => s.segment) : Array.from(normalized);
}

export const isValidKabyleWord = (word) => {
  const letters = splitLetters(word);
  return letters.length === 5 && letters.every((l) => KABYLE_ALPHABET.has(l));
};

/** A single key press (physical or composed) -> a Kabyle letter, or null. */
export function normalizeInputLetter(key) {
  const letters = splitLetters(normalizeWord(key));
  return letters.length === 1 && KABYLE_ALPHABET.has(letters[0]) ? letters[0] : null;
}

export const composeLetter = (key) => COMPOSE_MAP[String(key).toLowerCase()] ?? null;
export const displayLetter = (letter) => letter.toLocaleUpperCase('und');
