import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useLocalStorage from './useLocalStorage.js';
import { getKeyStates } from '../utils/evaluateGuess.js';
import { checkHardMode, isValidWord } from '../utils/wordValidation.js';
import { composeLetter, normalizeInputLetter, normalizeWord } from '../utils/kabyleNormalization.js';
import { emptyStats, recordResult } from '../utils/statistics.js';
import { t } from '../data/strings.js';

const REVEAL_MS = 1800;

export default function useWordle({ puzzle, hardMode, inputEnabled, onGameEnd }) {
  const { answer, dateKey, puzzleNumber, mode } = puzzle;
  const prefix = mode === 'dev' ? 'taqbaylit:dev:' : 'taqbaylit:';

  const [stored, setStored] = useLocalStorage(`${prefix}game`, null);
  const game = stored && stored.date === dateKey ? stored : { date: dateKey, guesses: [], status: 'playing', hardMode: false };
  const [stats, setStats] = useLocalStorage(`${prefix}stats`, emptyStats());

  const [current, setCurrent] = useState([]); // array of Kabyle letters, never a raw string
  const [revealRow, setRevealRow] = useState(null);
  const [shake, setShake] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const timers = useRef([]);
  const composing = useRef(false);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = useCallback((fn, ms) => { timers.current.push(setTimeout(fn, ms)); }, []);

  const notify = useCallback((message, duration = 1500) => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((list) => [{ id, message }, ...list].slice(0, 3));
    if (duration) later(() => setToasts((list) => list.filter((x) => x.id !== id)), duration);
  }, [later]);

  const reject = useCallback((message) => {
    notify(message);
    setShake(true);
    later(() => setShake(false), 600);
  }, [notify, later]);

  const addLetter = useCallback((letter) => {
    if (game.status !== 'playing') return notify(t('finished'));
    if (revealRow !== null) return undefined;
    setCurrent((c) => (c.length >= 5 ? c : [...c, letter]));
    return undefined;
  }, [game.status, revealRow, notify]);

  const deleteLetter = useCallback(() => {
    if (game.status !== 'playing' || revealRow !== null) return;
    setCurrent((c) => c.slice(0, -1));
  }, [game.status, revealRow]);

  const submitGuess = useCallback(() => {
    if (game.status !== 'playing') return notify(t('finished'));
    if (revealRow !== null) return undefined;
    if (current.length < 5) return reject(t('notEnough'));
    const word = normalizeWord(current.join(''));
    if (!isValidWord(word)) return reject(t('notInList'));
    if (game.guesses.includes(word)) return reject(t('alreadyGuessed'));
    if (hardMode) {
      const error = checkHardMode(word, game.guesses, answer);
      if (error) return reject(error);
    }

    const guesses = [...game.guesses, word];
    const won = word === answer;
    const lost = !won && guesses.length === 6;
    const status = won ? 'won' : lost ? 'lost' : 'playing';
    setStored({ date: dateKey, guesses, status, hardMode: game.hardMode || hardMode });
    setCurrent([]);
    setRevealRow(guesses.length - 1);
    if (status !== 'playing') setStats((s) => recordResult(s, won, guesses.length));

    later(() => {
      setRevealRow(null);
      if (lost) notify(answer.toLocaleUpperCase('und'), 0);
      if (status !== 'playing') later(() => onGameEnd?.(status), won ? 1400 : 600);
    }, REVEAL_MS);
    return undefined;
  }, [game, current, revealRow, hardMode, answer, dateKey, setStored, setStats, notify, reject, later, onGameEnd]);

  // Physical keyboard: direct Kabyle letters (OS layout) or the "." compose method.
  useEffect(() => {
    if (!inputEnabled) return undefined;
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target.isContentEditable) return;
      if (event.key === 'Escape') { composing.current = false; return; }
      if (event.key === 'Enter') {
        if (tag === 'BUTTON') return;
        composing.current = false;
        submitGuess();
      } else if (event.key === 'Backspace') {
        composing.current = false;
        deleteLetter();
      } else if (event.key === '.' && !composing.current) {
        composing.current = true;
        notify(t('composeHint'), 2500);
      } else if (event.key.length >= 1 && event.key.length <= 2) {
        const letter = composing.current ? composeLetter(event.key) : normalizeInputLetter(event.key);
        composing.current = false;
        if (letter) addLetter(letter);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inputEnabled, addLetter, deleteLetter, submitGuess, notify]);

  const visibleGuesses = revealRow === null ? game.guesses : game.guesses.slice(0, revealRow);
  const keyStates = useMemo(() => getKeyStates(visibleGuesses, answer), [visibleGuesses, answer]);

  return { answer, puzzleNumber, game, stats, current, revealRow, shake, toasts, keyStates, addLetter, deleteLetter, submitGuess, notify };
}
