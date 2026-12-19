import { memo } from 'react';
import { Delete } from 'lucide-react';
import { displayLetter } from '../utils/kabyleNormalization.js';
import { t } from '../data/strings.js';

function Key({ value, state, onPress }) {
  const wide = value === 'enter' || value === 'delete';
  const name = value === 'delete' ? t('delete') : value === 'enter' ? t('enter') : displayLetter(value);
  return (
    <button
      type="button"
      className={`key${wide ? ' wide' : ''}`}
      data-state={state || 'unused'}
      aria-label={state && !wide ? `${name}, ${state}` : name}
      onClick={() => onPress(value)}
    >
      {value === 'delete' ? <Delete size={22} aria-hidden="true" /> : value === 'enter' ? t('enter') : displayLetter(value)}
    </button>
  );
}

export default memo(Key);
