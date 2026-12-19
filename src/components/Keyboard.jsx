import { useCallback } from 'react';
import Key from './Key.jsx';
import { KEYBOARD_ROWS } from '../utils/kabyleNormalization.js';

export default function Keyboard({ keyStates, onLetter, onEnter, onDelete }) {
  const press = useCallback((value) => {
    if (value === 'enter') onEnter();
    else if (value === 'delete') onDelete();
    else onLetter(value);
  }, [onLetter, onEnter, onDelete]);

  return (
    <div className="keyboard" aria-label="Keyboard">
      {KEYBOARD_ROWS.map((row, i) => (
        <div className={`key-row${i === 3 ? ' special' : ''}`} key={i}>
          {row.map((k) => <Key key={k} value={k} state={keyStates[k]} onPress={press} />)}
        </div>
      ))}
    </div>
  );
}
