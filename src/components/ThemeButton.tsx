import { useEffect, useState } from 'react';
import { t } from '../i18n';
import { saveSettings, useApp } from '../store/store';
import type { Settings } from '../store/types';
import { Icon } from './icons';

const query = () => window.matchMedia('(prefers-color-scheme: light)');

/** True when the app shows its light colours */
export function useLight(theme: Settings['theme']): boolean {
  const [phoneLight, setPhoneLight] = useState(() => query().matches);
  useEffect(() => {
    const q = query();
    const update = () => setPhoneLight(q.matches);
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, []);
  return theme === 'light' || (theme === 'system' && phoneLight);
}

export function ThemeButton() {
  const light = useLight(useApp().settings.theme);
  return (
    <button className="icon-btn" aria-label={light ? t('Use dark colours') : t('Use light colours')} onClick={() => saveSettings({ theme: light ? 'dark' : 'light' })}>
      <Icon name={light ? 'moon' : 'sun'} />
    </button>
  );
}
