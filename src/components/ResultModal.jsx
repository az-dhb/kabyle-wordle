import Modal from './Modal.jsx';
import { StatsBody } from './StatsModal.jsx';
import { displayLetter, splitLetters } from '../utils/kabyleNormalization.js';
import { dictionary } from '../utils/dictionaryValidation.js';
import { t } from '../data/strings.js';

export default function ResultModal({ onClose, game, answer, ...props }) {
  const won = game.status === 'won';
  const info = dictionary.meta.get(answer);
  return (
    <Modal title={won ? t('solved') : t('gameOver')} onClose={onClose}>
      <p className="result-line">
        {won ? t('solvedIn', { n: game.guesses.length }) : <>{t('wordWas')} <strong>{splitLetters(answer).map(displayLetter).join('')}</strong></>}
      </p>
      {info?.meaning && (
        <p className="result-meaning">
          <strong>{t('meaning')}:</strong> {info.meaning}
          <span>{t('meaningSource', { source: (info.source || []).join(', '), level: info.verificationLevel })}</span>
        </p>
      )}
      <StatsBody game={game} {...props} />
    </Modal>
  );
}
