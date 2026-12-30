import { Component, useEffect, useState, type ReactNode } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import type { SessionId } from './data/types';
import { phases } from './data/program';
import { Icon } from './components/icons';
import { Toast, toast, useRoute } from './components/ui';
import { load, setSaveErrorHandler, useApp } from './store/store';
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

const tabs = [['/', 'Today', 'today'], ['/plan', 'Plan', 'plan'], ['/food', 'Food', 'food'], ['/progress', 'Progress', 'progress'], ['/more', 'More', 'more']] as const;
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

function useTheme(theme: 'dark' | 'light' | 'system') {
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const light = theme === 'light' || (theme === 'system' && query.matches);
      document.documentElement.dataset.theme = light ? 'light' : 'dark';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#eff3f0' : '#0d1412');
    };
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [theme]);
}

export function App() {
  const s = useApp();
  const route = useRoute();
  const [failed, setFailed] = useState(false);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, r) { if (r) setInterval(() => { if (navigator.onLine) r.update().catch(() => {}); }, 60 * 60 * 1000); },
  });
  useTheme(s.settings.theme);
  useEffect(() => {
    setSaveErrorHandler(toast);
    load().catch((e: unknown) => { console.error(e); setFailed(true); });
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [route]);

  if (failed) return <main className="screen"><h1>The app cannot open its storage</h1><p>Close other tabs with this app, leave private mode, and open it again.</p><button className="btn primary" onClick={() => window.location.reload()}>Try again</button></main>;
  if (!s.ready) return null;
  if (!s.profile) return <><Onboarding /><Toast /></>;

  const name = route.split('/')[1];
  if (name === 'workout') return <><Workout /><Toast /></>;
  const tab = tabOf[name] ?? '/more';
  return (
    <>
      {needRefresh && (
        <div className="screen" style={{ paddingBottom: 0 }}>
          <div className="note good-bg row between"><span className="small strong">A new version is ready.</span><button className="btn" onClick={() => updateServiceWorker(true)}>Update</button></div>
        </div>
      )}
      {screen(route)}
      <div className="tabs">
        <nav aria-label="Main">
          {tabs.map(([path, label, icon]) => <a key={path} href={`#${path}`} aria-current={tab === path ? 'page' : undefined}><Icon name={icon} />{label}</a>)}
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
        <h1>Something went wrong</h1>
        <p>Your data is still saved on this phone.</p>
        <button className="btn primary big" onClick={() => { window.location.hash = '/'; window.location.reload(); }}>Open the app again</button>
      </main>
    );
  }
}
