import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import GameBoard from './components/GameBoard.jsx';
import Keyboard from './components/Keyboard.jsx';
import Notification from './components/Notification.jsx';
import HelpModal from './components/HelpModal.jsx';
import StatsModal from './components/StatsModal.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import ResultModal from './components/ResultModal.jsx';
import AboutModal from './components/AboutModal.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import useWordle from './hooks/useWordle.js';
import { getTodaysPuzzle } from './utils/dailyWord.js';
import { dictionary } from './utils/dictionaryValidation.js';
import { buildShareText } from './utils/statistics.js';
import { t } from './data/strings.js';

const DEFAULT_SETTINGS = { hardMode: false, dark: false, highContrast: false, onscreenOnly: false };

function Game({ puzzle, settings, setSettings }) {
  const [seenHelp, setSeenHelp] = useLocalStorage('taqbaylit:seen-help', false);
  const [modal, setModal] = useState(null);

  const onGameEnd = useCallback(() => setModal('result'), []);
  const wordle = useWordle({ puzzle, hardMode: settings.hardMode, inputEnabled: !modal && !settings.onscreenOnly, onGameEnd });
  const { game, stats, answer, notify } = wordle;

  // First visit: show instructions. Returning to a finished game: show the result.
  useEffect(() => {
    const id = setTimeout(() => {
      if (game.status !== 'playing') setModal('result');
      else if (!seenHelp) setModal('help');
    }, 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeModal = useCallback(() => { setModal(null); setSeenHelp(true); }, [setSeenHelp]);

  const share = useCallback(async () => {
    const text = buildShareText({
      guesses: game.guesses, answer, puzzleNumber: puzzle.puzzleNumber, won: game.status === 'won', highContrast: settings.highContrast,
    });
    try {
      await navigator.clipboard.writeText(text);
      notify(t('copied'));
    } catch {
      notify(t('copyFailed'));
    }
  }, [game, answer, puzzle.puzzleNumber, settings.highContrast, notify]);

  const shared = { stats, game, onShare: share };
  return (
    <>
      <Header onOpen={setModal} />
      {puzzle.mode === 'dev' && <div className="banner dev-bar">DEV ONLY: answer taken from unverified candidates (?devAnswer). Stats are kept separate.</div>}
      <Notification toasts={wordle.toasts} />
      <main className="main">
        <GameBoard guesses={game.guesses} current={wordle.current} answer={answer} revealRow={wordle.revealRow} shake={wordle.shake} status={game.status} />
      </main>
      <Keyboard keyStates={wordle.keyStates} onLetter={wordle.addLetter} onEnter={wordle.submitGuess} onDelete={wordle.deleteLetter} />
      {modal === 'help' && <HelpModal onClose={closeModal} />}
      {modal === 'about' && <AboutModal onClose={closeModal} puzzle={puzzle} />}
      {modal === 'stats' && <StatsModal onClose={closeModal} {...shared} />}
      {modal === 'result' && <ResultModal onClose={closeModal} answer={answer} {...shared} />}
      {modal === 'settings' && (
        <SettingsModal settings={settings} onChange={setSettings} gameInProgress={game.status === 'playing' && game.guesses.length > 0} onClose={closeModal} />
      )}
    </>
  );
}

function DictionaryWarning() {
  const { stats, problems } = dictionary;
  return (
    <main className="dev-warning" role="alert">
      <h1>TAQBAYLIT</h1>
      <p><strong>No reviewed daily words yet.</strong> The game will not pick an answer from unverified candidates.</p>
      <ol>
        <li><code>python scripts/clean_kabyle_dictionary.py</code> builds <code>valid-words.json</code> ({stats.valid} accepted guesses now) and <code>word-metadata.json</code> from <code>candidates.json</code>.</li>
        <li>A fluent speaker reviews entries in <code>scripts/out/daily-review-queue.json</code> and sets <code>verificationLevel: 3</code> and <code>dailyEligible: true</code> in <code>word-metadata.json</code>.</li>
        <li><code>python scripts/validate_kabyle_words.py --build-daily</code> writes <code>daily-words.json</code>.</li>
      </ol>
      <p>To try the game before review, run the dev server and open <code>/?devAnswer=1</code>. That uses an unverified word and is disabled in production builds.</p>
      {problems.length > 0 && <ul className="small">{problems.slice(0, 10).map((p) => <li key={p}>{p}</li>)}</ul>}
    </main>
  );
}

export default function App() {
  const [settings, setSettings] = useLocalStorage('taqbaylit:settings', DEFAULT_SETTINGS);
  const puzzle = useMemo(() => getTodaysPuzzle(), []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.dark ? 'dark' : 'light';
    root.dataset.contrast = settings.highContrast ? 'high' : 'normal';
  }, [settings.dark, settings.highContrast]);

  return (
    <div className="app">
      {puzzle.mode === 'unavailable' ? <DictionaryWarning /> : <Game puzzle={puzzle} settings={settings} setSettings={setSettings} />}
    </div>
  );
}
