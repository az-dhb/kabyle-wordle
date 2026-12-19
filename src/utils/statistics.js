import { evaluateGuess } from './evaluateGuess.js';

export const emptyStats = () => ({
  played: 0, wins: 0, streak: 0, maxStreak: 0, distribution: [0, 0, 0, 0, 0, 0],
});

export function recordResult(stats, won, guessCount) {
  const next = { ...stats, distribution: [...stats.distribution], played: stats.played + 1 };
  if (won) {
    next.wins += 1;
    next.streak += 1;
    next.maxStreak = Math.max(next.maxStreak, next.streak);
    next.distribution[guessCount - 1] += 1;
  } else {
    next.streak = 0;
  }
  return next;
}

export const winPercentage = (s) => (s.played ? Math.round((s.wins / s.played) * 100) : 0);

export function buildShareText({ guesses, answer, puzzleNumber, won, highContrast }) {
  const emoji = { correct: highContrast ? '🟧' : '🟩', present: highContrast ? '🟦' : '🟨', absent: '⬛' };
  const rows = guesses.map((g) => evaluateGuess(g, answer).map((s) => emoji[s]).join(' '));
  const label = `#${String(puzzleNumber).padStart(3, '0')}`;
  // Only emoji and the score are shared: the answer is never included.
  return `TAQBAYLIT WORDLE\nPuzzle ${label}\n\n${rows.join('\n')}\n\n${won ? guesses.length : 'X'}/6`;
}
