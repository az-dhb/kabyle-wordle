import { useEffect, useRef, useState } from 'react';
import { BarChart3, CircleHelp, Info, Menu, Settings } from 'lucide-react';
import { t } from '../data/strings.js';

export default function Header({ onOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const away = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
    const esc = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [menuOpen]);

  const choose = (name) => { setMenuOpen(false); onOpen(name); };

  return (
    <header className="header">
      <div className="header-side left" ref={menuRef}>
        <button type="button" className="icon-btn" aria-label={t('menu')} aria-expanded={menuOpen} title={t('menu')} onClick={() => setMenuOpen((o) => !o)}>
          <Menu size={24} />
        </button>
        {menuOpen && (
          <nav className="menu" aria-label={t('menu')}>
            <button type="button" onClick={() => choose('help')}>{t('help')}</button>
            <button type="button" onClick={() => choose('stats')}>{t('stats')}</button>
            <button type="button" onClick={() => choose('settings')}>{t('settings')}</button>
            <button type="button" onClick={() => choose('about')}>{t('about')}</button>
          </nav>
        )}
      </div>
      <h1 className="title">TAQBAYLIT</h1>
      <div className="header-side right">
        <button type="button" className="icon-btn" aria-label={t('about')} title={t('about')} onClick={() => onOpen('about')}><Info size={24} /></button>
        <button type="button" className="icon-btn" aria-label={t('help')} title={t('help')} onClick={() => onOpen('help')}><CircleHelp size={24} /></button>
        <button type="button" className="icon-btn" aria-label={t('stats')} title={t('stats')} onClick={() => onOpen('stats')}><BarChart3 size={24} /></button>
        <button type="button" className="icon-btn" aria-label={t('settings')} title={t('settings')} onClick={() => onOpen('settings')}><Settings size={24} /></button>
      </div>
    </header>
  );
}
