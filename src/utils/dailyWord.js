import { dictionary } from './dictionaryValidation.js';

// Puzzle #001 is published on this local calendar date. Edit before launch.
const LAUNCH = Date.UTC(2026, 11, 19);
const MS_PER_DAY = 86400000;
const pad = (n) => String(n).padStart(2, '0');
const mod = (n, m) => ((n % m) + m) % m;

export const getDateKey = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function getPuzzleNumber(date = new Date()) {
  const localDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((localDay - LAUNCH) / MS_PER_DAY) + 1;
}

export const formatPuzzleNumber = (n) => `#${String(n).padStart(3, '0')}`;

/**
 * mode 'daily'       -> answer from reviewed daily-words.json (order in the file = schedule)
 * mode 'dev'         -> DEV BUILD ONLY, opt-in with ?devAnswer=1: answer from UNVERIFIED valid-words
 * mode 'unavailable' -> nothing reviewed yet: the app shows a warning instead of guessing
 */
export function getTodaysPuzzle(date = new Date()) {
  const dateKey = getDateKey(date);
  const puzzleNumber = getPuzzleNumber(date);
  const { dailyWords, validSet } = dictionary;
  if (dailyWords.length) return { mode: 'daily', answer: dailyWords[mod(puzzleNumber - 1, dailyWords.length)], dateKey, puzzleNumber };
  const devRequested = import.meta.env.DEV && new URLSearchParams(window.location.search).has('devAnswer');
  if (devRequested && validSet.size) {
    const pool = [...validSet].sort();
    return { mode: 'dev', answer: pool[mod(puzzleNumber - 1, pool.length)], dateKey, puzzleNumber };
  }
  return { mode: 'unavailable', answer: null, dateKey, puzzleNumber };
}

export function msUntilNextPuzzle(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
}
