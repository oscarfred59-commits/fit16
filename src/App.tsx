import { Component, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import type { SessionId } from './data/types';
import { phases } from './data/program';
import { Icon } from './components/icons';
import { Toast, toast, useRoute } from './components/ui';
import { load, setSaveErrorHandler, useApp } from './store/store';
import type { Settings as SettingsType } from './store/types';
import { useLight } from './components/ThemeButton';
import { CheckIn } from './screens/CheckIn';
import { Food, Portions } from './screens/Food';
import { Kitchen } from './screens/Kitchen';
import { ExercisePage, Exercises } from './screens/Library';
import { More, Safety, Settings, Supplements } from './screens/More';
import { Onboarding } from './screens/Onboarding';
import { Plan, SessionPage, Week } from './screens/Plan';
import { Progress } from './screens/Progress';
import { Today } from './screens/Today';
import { Workout } from './screens/Workout';
import { isRtl, msg, phoneLang, setLang, setToWoman, t } from './i18n';

const tabs = [['/', msg('Today'), 'today'], ['/plan', msg('Plan'), 'plan'], ['/food', msg('Food'), 'food'], ['/progress', msg('Progress'), 'progress'], ['/more', msg('More'), 'more']] as const;
const tabOf: Record<string, string> = { '': '/', plan: '/plan', session: '/plan', checkin: '/', food: '/food', kitchen: '/food', portions: '/food', progress: '/progress' };

function screen(route: string): ReactNode {
  const [, name, a, b] = route.split('/');
  const week = Number(a);
  const validWeek = Number.isInteger(week) && week >= 1 && week <= 16;
  switch (name) {
    case 'plan': return validWeek ? <Week key={week} week={week} /> : <Plan />;
    case 'session': return validWeek && phases[0].sessions.some((s) => s.id === b) ? <SessionPage key={route} week={week} id={b as SessionId} /> : <Plan />;
    case 'checkin': return validWeek ? <CheckIn key={week} week={week} /> : <Today />;
    case 'food': return <Food />;
    case 'kitchen': return <Kitchen />;
    case 'portions': return <Portions />;
    case 'progress': return <Progress />;
    case 'exercises': return <Exercises />;
    case 'exercise': return <ExercisePage key={a} id={a} />;
    case 'supplements': return <Supplements />;
    case 'safety': return <Safety />;
    case 'settings': return <Settings />;
    case 'more': return <More />;
    default: return <Today />;
  }
}

const barColors = { man: { dark: '#0a2a24', light: '#e9fbf4' }, woman: { dark: '#2d0f22', light: '#fff0f6' } };

/** Colours, language and reading direction of the whole page */
function usePage(settings: SettingsType) {
  const lang = settings.lang ?? phoneLang();
  const sex = settings.sex ?? 'man';
  const light = useLight(settings.theme);
  // Set before anything is drawn, because every screen asks for its texts while drawing
  setLang(lang);
  setToWoman(sex === 'woman');
  useLayoutEffect(() => {
    const page = document.documentElement;
    page.lang = lang;
    page.dir = isRtl(lang) ? 'rtl' : 'ltr';
    page.dataset.theme = light ? 'light' : 'dark';
    page.dataset.look = sex === 'woman' ? 'pink' : 'green';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', barColors[sex][light ? 'light' : 'dark']);
  }, [lang, light, sex]);
}

export function App() {
  const s = useApp();
  const route = useRoute();
  const [failed, setFailed] = useState(false);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, r) { if (r) setInterval(() => { if (navigator.onLine) r.update().catch(() => {}); }, 60 * 60 * 1000); },
  });
  usePage(s.settings);
  useEffect(() => {
    setSaveErrorHandler(toast);
    load().catch((e: unknown) => { console.error(e); setFailed(true); });
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [route]);

  if (failed) return <main className="screen"><h1>{t('The app cannot open its storage')}</h1><p>{t('Close other tabs with this app, leave private mode, and open it again.')}</p><button className="btn primary" onClick={() => window.location.reload()}>{t('Try again')}</button></main>;
  if (!s.ready) return null;
  if (!s.profile) return <><Onboarding /><Toast /></>;

  const name = route.split('/')[1];
  if (name === 'workout') return <><Workout /><Toast /></>;
  const tab = tabOf[name] ?? '/more';
  return (
    <>
      {needRefresh && (
        <div className="screen" style={{ paddingBottom: 0 }}>
          <div className="note good-bg row between"><span className="small strong">{t('A new version is ready.')}</span><button className="btn" onClick={() => updateServiceWorker(true)}>{t('Update')}</button></div>
        </div>
      )}
      {screen(route)}
      <div className="tabs">
        <nav aria-label={t('Main')}>
          {tabs.map(([path, label, icon]) => <a key={path} href={`#${path}`} aria-current={tab === path ? 'page' : undefined}><span><Icon name={icon} /></span>{t(label)}</a>)}
        </nav>
      </div>
      <Toast />
    </>
  );
}

/** Keeps a problem in one screen from locking you out of your data */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  componentDidCatch(e: unknown) { console.error(e); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="screen">
        <h1>{t('Something went wrong')}</h1>
        <p>{t('Your data is still saved on this phone.')}</p>
        <button className="btn primary big" onClick={() => { window.location.hash = '/'; window.location.reload(); }}>{t('Open the app again')}</button>
      </main>
    );
  }
}
