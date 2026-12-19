import { evaluateGuess } from '../utils/evaluateGuess.js';
import { splitLetters } from '../utils/kabyleNormalization.js';
import Tile from './Tile.jsx';

export default function GameBoard({ guesses, current, answer, revealRow, shake, status }) {
  const rows = Array.from({ length: 6 }, (_, rowIndex) => {
    const submitted = guesses[rowIndex];
    const isCurrent = rowIndex === guesses.length;
    const letters = submitted ? splitLetters(submitted) : isCurrent ? current : [];
    const states = submitted ? evaluateGuess(submitted, answer) : null;
    const winning = status === 'won' && rowIndex === guesses.length - 1 && revealRow === null;
    return (
      <div className={`row${isCurrent && shake ? ' shake' : ''}`} key={rowIndex} role="row" aria-label={`Row ${rowIndex + 1}`}>
        {Array.from({ length: 5 }, (_, col) => (
          <Tile
            key={`${col}-${submitted ? 's' : letters[col] || ''}`}
            letter={letters[col] || ''}
            state={states ? states[col] : 'empty'}
            index={col}
            reveal={revealRow === rowIndex}
            win={winning}
            pop={isCurrent && !!letters[col]}
          />
        ))}
      </div>
    );
  });
  return <div className="board" role="grid" aria-label="Game board">{rows}</div>;
}
