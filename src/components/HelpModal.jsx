import Modal from './Modal.jsx';
import Tile from './Tile.jsx';
import { COMPOSE_MAP, SPECIAL_LETTERS as S, displayLetter } from '../utils/kabyleNormalization.js';
import { TRANSLATIONS_PENDING, t } from '../data/strings.js';

// Colour demonstration only: these five letters are deliberately NOT presented as a word.
const SAMPLE = ['a', S.epsilon, S.dDot, S.gamma, S.rDot];

const Example = ({ index, state, textKey }) => (
  <div className="example">
    <div className="example-row">
      {SAMPLE.map((l, i) => <Tile key={i} letter={l} state={i === index ? state : 'empty'} />)}
    </div>
    <p>{t(textKey, { letter: displayLetter(SAMPLE[index]) })}</p>
  </div>
);

export default function HelpModal({ onClose }) {
  return (
    <Modal title={t('help')} onClose={onClose}>
      <div className="help">
        {TRANSLATIONS_PENDING && (
          <p className="banner">Development notice: interface text is an English placeholder until reviewed Kabyle wording is added in <code>src/data/strings.js</code>.</p>
        )}
        <p className="lead">{t('helpLead')}</p>
        <ul><li>{t('rule1')}</li><li>{t('rule2')}</li></ul>
        <h3>{t('examples')}</h3>
        <Example index={1} state="correct" textKey="exCorrect" />
        <Example index={2} state="present" textKey="exPresent" />
        <Example index={3} state="absent" textKey="exAbsent" />
        <p className="small">{t('exampleNote')}</p>
        <h3>{t('inputTitle')}</h3>
        <p>{t('inputHelp')}</p>
        <p className="compose">
          {Object.entries(COMPOSE_MAP).map(([k, l]) => <span key={k}><kbd>.</kbd> <kbd>{k}</kbd> → <b>{displayLetter(l)}</b></span>)}
        </p>
        <p className="foot">{t('daily')}</p>
      </div>
    </Modal>
  );
}
