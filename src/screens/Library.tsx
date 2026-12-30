import { useState } from 'react';
import type { Pattern } from '../data/types';
import { exerciseById, exercises, getExercise } from '../data/exercises';
import { Header } from '../components/ui';
import { Icon } from '../components/icons';
import { Video } from '../components/Video';
import { shortDate } from '../logic/dates';
import { jointNames } from '../logic/names';
import { exerciseHistory } from '../store/select';
import { useApp } from '../store/store';
import { comma, dec, msg, t } from '../i18n';

const groups: [string, Pattern[]][] = [
  [msg('Chest'), ['horizontal-push', 'chest-isolation']],
  [msg('Shoulders'), ['vertical-push', 'side-delt', 'rear-delt']],
  [msg('Back muscles'), ['vertical-pull', 'horizontal-pull']],
  [msg('Arms'), ['triceps', 'biceps']],
  [msg('Legs and glutes'), ['squat', 'hinge', 'glutes', 'knee-extension', 'knee-flexion', 'single-leg', 'calves']],
  [msg('Core'), ['core']],
  [msg('Cardio'), ['cardio']],
  [msg('Mobility'), ['mobility']],
];

export function Exercises() {
  const [q, setQ] = useState('');
  const match = exercises.filter((e) => `${e.name} ${e.muscles} ${e.equipment} ${t(e.name)} ${t(e.muscles)} ${t(e.equipment)}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <main className="screen">
      <Header back="/more" title={t('Exercises')} sub={t('{0} exercises with video and form cues', exercises.length)} />
      <label className="field"><span className="sr">{t('Search')}</span><input className="input" type="search" placeholder={t('Search, for example chest or bike')} value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {match.length === 0 && <p className="muted">{t('No exercise matches. Try a muscle or a machine.')}</p>}
      {groups.map(([name, patterns]) => {
        const list = match.filter((e) => patterns.includes(e.pattern));
        return list.length > 0 && (
          <section key={name} className="card flush" style={{ paddingTop: 14 }}>
            <h2>{t(name)}</h2>
            <div className="divide">{list.map((e) => <a key={e.id} className="item" href={`#/exercise/${e.id}`}><div className="grow"><div className="strong">{t(e.name)}</div><div className="small muted">{t(e.equipment)}</div></div><Icon name="next" size={20} /></a>)}</div>
          </section>
        );
      })}
    </main>
  );
}

export function ExercisePage({ id }: { id: string }) {
  const s = useApp();
  const e = exerciseById[id];
  if (!e) return <main className="screen"><Header back="/exercises" title={t('Exercise not found')} /></main>;
  const history = exerciseHistory(s, id).slice(0, 5);
  return (
    <main className="screen">
      <Header back title={t(e.name)} sub={t(e.muscles)} />
      <Video key={id} exerciseId={id} />
      <section className="card"><h2>{t('Do it well')}</h2><ol>{e.cues.map((c) => <li key={c}>{t(c)}</li>)}</ol></section>
      <section className="card"><h2>{t('Common mistakes')}</h2><ul>{e.mistakes.map((c) => <li key={c}>{t(c)}</li>)}</ul></section>
      <section className="card flush" style={{ paddingTop: 14 }}>
        <h2>{t('Alternatives')}</h2>
        <div className="divide">
          {([[t('Machine busy'), e.alts.busy], [t('Pain or discomfort'), e.alts.pain]] as const).map(([why, alt]) => (
            <a key={why} className="item" href={`#/exercise/${alt}`}><div className="grow"><div className="small muted">{why}</div><div className="strong">{t(getExercise(alt).name)}</div></div><Icon name="next" size={20} /></a>
          ))}
        </div>
      </section>
      <p className="small muted">{t('Equipment: {0}.', t(e.equipment))} {e.joints.length > 0 && t('Loads most: {0}.', e.joints.map((j) => t(jointNames[j]).toLowerCase()).join(comma()))}</p>
      {history.length > 0 && (
        <section className="card"><h2>{t('Your last sessions')}</h2>
          <table className="num small"><tbody>{history.map((h, i) => <tr key={i}><td>{shortDate(h.date)}</td><td>{h.log.sets.map((x) => (x.weight ? t('{0} kg × {1}', dec(x.weight), x.reps) : x.reps)).join(', ')}</td></tr>)}</tbody></table>
        </section>
      )}
    </main>
  );
}
