
import Modal from './Modal.jsx';
import { dictionary } from '../utils/dictionaryValidation.js';
import { t } from '../data/strings.js';

export default function AboutModal({ onClose, puzzle }) {
  const { stats, problems } = dictionary;

  return (
    <Modal title={t('about')} onClose={onClose}>
      <div className="help about">
        <p>
          Words come from the KabLex lexical dataset.
          Having a word in KabLex does not make it verified.
        </p>

        <ul>
          <li>Accepted guesses: <b>{stats.valid}</b></li>
          <li>Level 1 (in KabLex): <b>{stats.levels[1]}</b></li>
          <li>Level 2 (cross-checked, Anelmad / Amawal): <b>{stats.levels[2]}</b></li>
          <li>Level 3 (reviewed by a fluent speaker): <b>{stats.levels[3]}</b></li>
          <li>Reviewed daily answers: <b>{stats.daily}</b></li>
        </ul>

        <section>
          <h3>Dictionary and data credits</h3>

          <p>
            Taqbaylit Wordle uses Kabyle vocabulary derived from
            third-party open datasets.
          </p>

          <ul>
            <li>
              <strong>CC BY 4.0:</strong> Vocabulary entries distributed
              under the Creative Commons Attribution 4.0 International license.
            </li>
            <li>
              <strong>MIT:</strong> Vocabulary entries distributed under
              the MIT License.
            </li>
            <li>
              <strong>CC0 1.0:</strong> Pronunciation configuration derived
              from an upstream CC0-licensed source.
            </li>
          </ul>

          <p>
            The dictionary data has been processed, normalized and filtered
            for five-letter gameplay. Some entries have not yet been
            independently reviewed by a fluent Kabyle speaker.
          </p>

          <p>
            Original source and licensing information is retained in the
            dictionary metadata.
          </p>

          <p>
            <strong>Licenses:</strong>
            <br />
            <a href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank" rel="noopener noreferrer">
              CC BY 4.0
            </a>
            <br />
            <a href="https://opensource.org/license/mit"
              target="_blank" rel="noopener noreferrer">
              MIT License
            </a>
            <br />
            <a href="https://creativecommons.org/publicdomain/zero/1.0/"
              target="_blank" rel="noopener noreferrer">
              CC0 1.0
            </a>
          </p>
        </section>

        {puzzle?.mode === 'dev' && (
          <p className="banner">
            DEV ONLY: today’s answer was taken from unverified candidates.
          </p>
        )}

        {problems.length > 0 && (
          <>
            <h3>Dictionary warnings</h3>
            <ul className="small">
              {problems.slice(0, 20).map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Modal>
  );
}
