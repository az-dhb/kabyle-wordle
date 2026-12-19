import Modal from './Modal.jsx';
import { t } from '../data/strings.js';

function Setting({ id, title, description, checked, disabled, onChange }) {
  return (
    <div className="setting">
      <div>
        <label htmlFor={id} className="setting-title">{title}</label>
        {description && <p className="setting-desc">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className="switch"
        disabled={disabled}
        onClick={() => onChange(!checked)}
      ><span className="knob" /></button>
    </div>
  );
}

export default function SettingsModal({ settings, onChange, gameInProgress, onClose }) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  return (
    <Modal title={t('settings')} onClose={onClose}>
      <Setting id="hard" title={t('hardMode')} checked={settings.hardMode} disabled={gameInProgress && !settings.hardMode}
        description={gameInProgress && !settings.hardMode
          ? t('hardModeLocked')
          : t('hardModeDesc')} onChange={set('hardMode')} />
      <Setting id="dark" title={t('dark')} checked={settings.dark} onChange={set('dark')} />
      <Setting id="contrast" title={t('contrast')} description={t('contrastDesc')}
        checked={settings.highContrast} onChange={set('highContrast')} />
      <Setting id="onscreen" title={t('onscreen')}
        description={t('onscreenDesc')}
        checked={settings.onscreenOnly} onChange={set('onscreenOnly')} />
    </Modal>
  );
}
