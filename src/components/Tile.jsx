import { memo } from 'react';
import { displayLetter } from '../utils/kabyleNormalization.js';

function Tile({ letter = '', state = 'empty', index = 0, reveal = false, win = false, pop = false }) {
  const classes = ['tile', reveal && 'reveal', win && 'win', pop && 'pop'].filter(Boolean).join(' ');
  const label = letter ? `${displayLetter(letter)}, ${state === 'empty' ? 'typed' : state}` : 'empty';
  return (
    <div
      className={classes}
      data-state={letter && state === 'empty' ? 'typing' : state}
      style={{ '--i': index }}
      role="img"
      aria-label={label}
    >
      {letter && displayLetter(letter)}
    </div>
  );
}

export default memo(Tile);
