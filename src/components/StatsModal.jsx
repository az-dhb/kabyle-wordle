import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import { msUntilNextPuzzle } from '../utils/dailyWord.js';
import { winPercentage } from '../utils/statistics.js';
import { t } from '../data/strings.js';

const pad = (n) => String(n).padStart(2, '0');

function Countdown() {
  const [ms, setMs] = useState(msUntilNextPuzzle());
  useEffect(() => {
    const id = setInterval(() => {
      const left = msUntilNextPuzzle();
      if (left > 86400000 - 1500) window.location.reload(); // midnight rolled over
      setMs(left);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor(ms / 1000);
  return <span className="timer">{pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}</span>;
}

export function StatsBody({ stats, game, onShare }) {
  const max = Math.max(1, ...stats.distribution);
  const highlight = game.status === 'won' ? game.guesses.length : null;
  const figures = [
    [stats.played, t('played')], [winPercentage(stats), t('winPct')],
    [stats.streak, t('streak')], [stats.maxStreak, t('maxStreak')],
  ];
  return (
    <>
      <div className="figures">
        {figures.map(([value, label]) => (
          <div className="figure" key={label}><span className="value">{value}</span><span className="label">{label}</span></div>
        ))}
      </div>
      <h3>{t('distribution')}</h3>
      <div className="distribution">
        {stats.distribution.map((count, i) => (
          <div className="dist-row" key={i}>
            <span className="dist-n">{i + 1}</span>
            <div className="dist-track">
              <div className={`dist-bar${highlight === i + 1 ? ' hl' : ''}`} style={{ width: `${count ? Math.max(8, (count / max) * 100) : 8}%` }}>{count}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="next">
        <div><h3>{t('next')}</h3><Countdown /></div>
        {game.status !== 'playing' && <button type="button" className="share" onClick={onShare}>{t('share')}</button>}
      </div>
    </>
  );
}

export default function StatsModal({ onClose, ...props }) {
  return <Modal title={t('stats')} onClose={onClose}><StatsBody {...props} /></Modal>;
}
