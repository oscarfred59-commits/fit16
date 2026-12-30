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

const groups: [string, Pattern[]][] = [
  ['Chest', ['horizontal-push', 'chest-isolation']],
  ['Shoulders', ['vertical-push', 'side-delt', 'rear-delt']],
  ['Back', ['vertical-pull', 'horizontal-pull']],
  ['Arms', ['triceps', 'biceps']],
  ['Legs and glutes', ['squat', 'hinge', 'glutes', 'knee-extension', 'knee-flexion', 'single-leg', 'calves']],
  ['Core', ['core']],
  ['Cardio', ['cardio']],
  ['Mobility', ['mobility']],
];

export function Exercises() {
  const [q, setQ] = useState('');
  const match = exercises.filter((e) => `${e.name} ${e.muscles} ${e.equipment}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <main className="screen">
      <Header back="/more" title="Exercises" sub={`${exercises.length} exercises with video and form cues`} />
      <label className="field"><span className="sr">Search</span><input className="input" type="search" placeholder="Search, for example chest or bike" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {match.length === 0 && <p className="muted">No exercise matches. Try a muscle or a machine.</p>}
      {groups.map(([name, patterns]) => {
        const list = match.filter((e) => patterns.includes(e.pattern));
        return list.length > 0 && (
          <section key={name} className="card flush" style={{ paddingTop: 14 }}>
            <h2>{name}</h2>
            <div className="divide">{list.map((e) => <a key={e.id} className="item" href={`#/exercise/${e.id}`}><div className="grow"><div className="strong">{e.name}</div><div className="small muted">{e.equipment}</div></div><Icon name="next" size={20} /></a>)}</div>
          </section>
        );
      })}
    </main>
  );
}

export function ExercisePage({ id }: { id: string }) {
  const s = useApp();
  const e = exerciseById[id];
  if (!e) return <main className="screen"><Header back="/exercises" title="Exercise not found" /></main>;
  const history = exerciseHistory(s, id).slice(0, 5);
  return (
    <main className="screen">
      <Header back title={e.name} sub={e.muscles} />
      <Video key={id} exerciseId={id} />
      <section className="card"><h2>Do it well</h2><ol>{e.cues.map((c) => <li key={c}>{c}</li>)}</ol></section>
      <section className="card"><h2>Common mistakes</h2><ul>{e.mistakes.map((c) => <li key={c}>{c}</li>)}</ul></section>
      <section className="card flush" style={{ paddingTop: 14 }}>
        <h2>Alternatives</h2>
        <div className="divide">
          {([['Machine busy', e.alts.busy], ['Pain or discomfort', e.alts.pain]] as const).map(([why, alt]) => (
            <a key={why} className="item" href={`#/exercise/${alt}`}><div className="grow"><div className="small muted">{why}</div><div className="strong">{getExercise(alt).name}</div></div><Icon name="next" size={20} /></a>
          ))}
        </div>
      </section>
      <p className="small muted">Equipment: {e.equipment}.{e.joints.length > 0 && ` Loads most: ${e.joints.map((j) => jointNames[j].toLowerCase()).join(', ')}.`}</p>
      {history.length > 0 && (
        <section className="card"><h2>Your last sessions</h2>
          <table className="num small"><tbody>{history.map((h, i) => <tr key={i}><td>{shortDate(h.date)}</td><td>{h.log.sets.map((x) => (x.weight ? `${x.weight} kg × ${x.reps}` : x.reps)).join(', ')}</td></tr>)}</tbody></table>
        </section>
      )}
    </main>
  );
}
