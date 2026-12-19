
import validWords from '../data/kabyle/valid-words.json';
import dailyWords from '../data/kabyle/daily-words.json';
import wordMetadata from '../data/kabyle/word-metadata.json';
import { isValidKabyleWord, normalizeWord } from './kabyleNormalization.js';

export function buildDictionary() {
  const problems = [];
  const validSet = new Set();

  // Every accepted dictionary word is a valid guess.
  validWords.forEach((word) => {
    const n = normalizeWord(word);

    if (isValidKabyleWord(n)) {
      validSet.add(n);
    } else {
      problems.push(`valid-words.json: "${word}" is not exactly five Kabyle letters`);
    }
  });

  const meta = new Map(
    wordMetadata.map((m) => [normalizeWord(m.word), m])
  );

  // Daily answers must be valid five-letter words in the main dictionary.
  // No manual verification or grammatical-category restriction.
  const daily = [];
  const seenDaily = new Set();

  dailyWords.forEach((word) => {
    const n = normalizeWord(word);

    if (!isValidKabyleWord(n)) {
      problems.push(`daily-words.json: "${word}" is not exactly five Kabyle letters`);
    } else if (!validSet.has(n)) {
      problems.push(`daily-words.json: "${n}" is not in valid-words.json`);
    } else if (!seenDaily.has(n)) {
      daily.push(n);
      seenDaily.add(n);
    }
  });

  const levels = { 1: 0, 2: 0, 3: 0 };

  meta.forEach((m) => {
    if (levels[m.verificationLevel] !== undefined) {
      levels[m.verificationLevel] += 1;
    }
  });

  return {
    validSet,
    dailyWords: daily,
    meta,
    problems,
    stats: {
      valid: validSet.size,
      daily: daily.length,
      levels,
    },
  };
}

export const dictionary = buildDictionary();
