import { dictionary } from './dictionaryValidation.js';
import { evaluateGuess } from './evaluateGuess.js';
import { displayLetter, normalizeWord, splitLetters } from './kabyleNormalization.js';
import { t } from '../data/strings.js';

export const isValidWord = (word) => dictionary.validSet.has(normalizeWord(word));

const ORDINALS = ['1', '2', '3', '4', '5'];

/** Error message if the guess breaks hard-mode rules, otherwise null. */
export function checkHardMode(guess, previousGuesses, answer) {
  const g = splitLetters(guess);
  for (const previous of previousGuesses) {
    const p = splitLetters(previous);
    const states = evaluateGuess(previous, answer);
    const required = {};
    for (let i = 0; i < 5; i += 1) {
      if (states[i] === 'correct' && g[i] !== p[i]) return t('hardPosition', { n: ORDINALS[i], letter: displayLetter(p[i]) });
      if (states[i] !== 'absent') required[p[i]] = (required[p[i]] || 0) + 1;
    }
    for (const [letter, count] of Object.entries(required)) {
      if (g.filter((x) => x === letter).length < count) return t('hardContain', { letter: displayLetter(letter) });
    }
  }
  return null;
}
