// All user-facing interface text. `kab` is intentionally empty until a fluent Kabyle speaker has
// reviewed the wording: fill it in and the game switches to it. Until then the English `en` text is
// shown as a development placeholder (see TRANSLATIONS_PENDING and the notice in the help dialog).
const S = {
  help: { en: 'How to play', kab: 'Amek Itturaren' }, stats: { en: 'Statistics', kab: 'Tiddiwin' }, settings: { en: 'Settings', kab: 'Iɣewwaṛen' }, about: { en: 'About the dictionary', kab: 'Ɣef tawinest' },
  menu: { en: 'Menu', kab: 'Umuɣ' }, close: { en: 'Close', kab: 'Mdel' }, enter: { en: 'Enter', kab: 'Sekcem' }, delete: { en: 'Delete', kab: 'Kkes' },
  helpLead: { en: 'Guess the hidden word in 6 tries.', kab: 'Tid awal yeffren deg 6 n yiɛewwiqen.' },
  rule1: { en: 'Each guess must be a valid 5-letter Kabyle word.', kab: 'Yal aɛeqli ilaq ad yili d awal aqbayli n 5 n yisekkilen iwulmen.' },
  rule2: { en: 'The color of the tiles shows how close your guess was to the word.', kab: 'Ccbaḥa n tfelwiyin tettbeggin-d amek i t-id-iqerreb usnulfu-inek ɣer wawal.' },
  examples: { en: 'Examples', kab: 'Imedyaten' },
  exCorrect: { en: '{letter} is in the word and in the correct spot.', kab: '{letter} yella deg wawal yerna deg umkan iwatan.' },
  exPresent: { en: '{letter} is in the word but in the wrong spot.', kab: '{letter} yella deg wawal maca deg umkan ur nelli ara d win iwatan..' },
  exAbsent: { en: '{letter} is not in the word in any spot.', kab: '{letter} ur yella ara deg wawal diɣen deg umkan iwatan.' },
  exampleNote: { en: 'Example tiles only: these letters are not a real word.', kab: 'Tifelwiyin n umedya kan : isekkilen-a mačči d awal n tidet.' },
  inputTitle: { en: 'Typing special letters', kab: 'Tira n yisekkilen usligen' },
  inputHelp: { en: 'On a physical keyboard, type a period, then a key:', kab: 'Deg tasfift tafizikt, aru-d tallit, syen tasarut:' },
  composeHint: { en: 'Special letter: press c d e g h j r s t or z', kab: 'Asekkil uslig: ṭṭef c d e g h j r s t neɣ z' },
  daily: { en: 'A new puzzle is available each day at midnight.', kab: 'Aḍris amaynut yettwaxdem yal ass ɣef tnaṣfa n yiḍ.' },
  notEnough: { en: 'Not enough letters', kab: 'Ur kfan ara yisekkilen' }, notInList: { en: 'Not in word list', kab: 'Mačči deg umuɣ n wawalen' }, alreadyGuessed: { en: 'Already guessed', kab: 'Tɣileḍ yakan' },
  finished: { en: 'You already finished today’s puzzle', kab: 'Tkemleḍ yakan aseɣwen n wass-a' },
  hardPosition: { en: 'Letter {n} must be {letter}', kab: 'Asekkil {n} ilaq ad yili {letter}' }, hardContain: { en: 'Guess must contain {letter}', kab: 'Aɛeqli ilaq ad yili d {letter}' },
  copied: { en: 'Copied results to clipboard', kab: 'Igmad ttwaseklen ɣer tfelwit n usekkil' }, copyFailed: { en: 'Could not copy results', kab: 'Ur yezmir ara ad yesnulfu igmaḍ' },
  solved: { en: 'You won!', kab: 'Terbeḥeḍ!' }, solvedIn: { en: 'Solved in {n}/6.', kab: 'Yettwafru deg {n}/6.' },
  gameOver: { en: 'Game over', kab: 'Yekfa urar' }, wordWas: { en: 'The word was', kab: 'Awal-nni yella' },
  meaning: { en: 'Meaning', kab: 'Anamek' }, meaningSource: { en: 'Source: {source}. Verification level {level} of 3.',kab: 'Aɣbalu: {source}. Aswir n usefqed {level} seg 3.' },
  played: { en: 'Played', kab: 'Yurar' }, winPct: { en: 'Win %', kab: 'Afran %' }, streak: { en: 'Current streak', kab: 'Tazrart n tura' }, maxStreak: { en: 'Max streak', kab: 'Tazrart tameqqrant' },
  distribution: { en: 'Guess distribution', kab: 'Aɣil tafreqt' }, next: { en: 'Next puzzle', kab: 'Aɣilif i d-iteddun' }, share: { en: 'Share', kab: 'Tazrawt' },
  hardMode: { en: 'Hard Mode', kab: 'Aḍris Aqesḥan' }, hardModeDesc: { en: 'Revealed hints must be used in later guesses.', kab: 'Ilaq ad ttwasqedcen yisumar yettwasbegnen deg tmuɣliwin n sdat.' },
  hardModeLocked: { en: 'Hard Mode can only be turned on at the start of a puzzle.', kab: 'Hard Mode ur yezmir ara ad yettwasbedd ala deg tazwara n yiwen n uḍris.' },
  dark: { en: 'Dark Mode', kab: 'Tagnit Tabarkant' }, contrast: { en: 'High Contrast Mode', kab: 'Tagnit n Umgired Aɛlayen' }, contrastDesc: { en: 'For improved color vision.', kab: 'I usnerni n tmuɣli n yini.' },
  onscreen: { en: 'Onscreen Keyboard Only', kab: 'Tasfift deg usekkil kan' }, onscreenDesc: { en: 'Ignore physical keyboard input.', kab: 'Ignore asekcem n tesfift n tfekka.' },
};

export const TRANSLATIONS_PENDING = Object.values(S).some((e) => !e.kab);

export function t(key, vars) {
  const entry = S[key];
  const text = entry ? entry.kab || entry.en : key;
  return vars ? text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : text;
}
