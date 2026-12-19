import { splitLetters } from './kabyleNormalization.js';

const RANK = { absent: 1, present: 2, correct: 3 };

/** Two-pass evaluation on Unicode letters (not UTF-16 units). */
export function evaluateGuess(guess, answer) {
  const g = splitLetters(guess);
  const a = splitLetters(answer);
  const result = Array(g.length).fill('absent');
  const remaining = {};
  for (let i = 0; i < g.length; i += 1) {
    if (g[i] === a[i]) result[i] = 'correct';
    else remaining[a[i]] = (remaining[a[i]] || 0) + 1;
  }
  for (let i = 0; i < g.length; i += 1) {
    if (result[i] === 'correct') continue;
    if (remaining[g[i]] > 0) {
      result[i] = 'present';
      remaining[g[i]] -= 1;
    }
  }
  return result;
}

/** Best state per letter; never downgrades (correct > present > absent). */
export function getKeyStates(guesses, answer) {
  const states = {};
  guesses.forEach((guess) => {
    const letters = splitLetters(guess);
    evaluateGuess(guess, answer).forEach((state, i) => {
      const letter = letters[i];
      if (!states[letter] || RANK[state] > RANK[states[letter]]) states[letter] = state;
    });
  });
  return states;
}
