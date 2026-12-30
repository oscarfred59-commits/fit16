import { useEffect, useRef, useState } from 'react';
import type { CardioBlock, Joint } from '../data/types';
import { getExercise } from '../data/exercises';
import { Icon } from '../components/icons';
import { beep, unlockSound } from '../components/sound';
import { go, mmss, replace, Sheet, Stepper, toast, useNow } from '../components/ui';
import { Video } from '../components/Video';
import { cardioPhase, effortText, hardText } from '../logic/cardio';
import { shortDate } from '../logic/dates';
import { jointNames, rpeText } from '../logic/names';
import type { ExerciseLog } from '../logic/progression';
import { exerciseHistory } from '../store/select';
import { patchActive, setActive, useApp } from '../store/store';
import type { ActiveSession, AppState } from '../store/types';
import { finishSession, logPain, plannedSession, stepsOf, suggestionFor, type Step } from '../store/workout';

/** Keeps the screen on while the workout is open */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        lock = await navigator.wakeLock?.request('screen');
        if (gone) void lock?.release();
      } catch { /* low battery or not supported: the workout still works */ }
    };
    void ask();
    document.addEventListener('visibilitychange', ask);
    return () => { gone = true; document.removeEventListener('visibilitychange', ask); void lock?.release(); };
  }, []);
}

const isTimed = (id: string) => ['time', 'mobility'].includes(getExercise(id).kind);
const unitOf = (id: string) => (isTimed(id) ? 'seconds' : 'reps');

export function Workout() {
  const app = useApp();
  const a = app.active;
  useWakeLock();
  const [leaving, setLeaving] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  // A new step or a swapped exercise starts at the top
  const place = a ? `${a.step} ${Object.values(a.swaps).join()}` : '';
  useEffect(() => { window.scrollTo(0, 0); }, [place]);
  useEffect(() => { if (!a) replace('/'); }, [a]);
  if (!a) return null;

  const session = plannedSession(a);
  const steps = stepsOf(a);
  const index = Math.min(a.step, steps.length - 1);
  const step = steps[index];
  const move = (to: number) => patchActive({ step: Math.max(0, Math.min(steps.length - 1, to)) });
  const next = () => {
    let to = index + 1;
    while (to < steps.length - 1) {
      const s = steps[to];
      if (!('skipped' in s) || !s.skipped) break;
      to += 1;
    }
    move(to);
  };
  const finish = () => {
    const log = finishSession(a);
    const sets = log.exercises.reduce((n, e) => n + e.sets.length, 0);
    toast(sets ? `Done. ${sets} sets saved.` : 'Done. Session saved.');
    replace('/');
  };

  return (
    <main className="screen full" ref={top} style={{ paddingBottom: 300 }}>
      <div className="row">
        <button className="icon-btn" aria-label="Leave workout" onClick={() => setLeaving(true)}><Icon name="close" /></button>
        <div className="grow">
          <div className="strong">{session.name}</div>
          <Elapsed since={a.startedAt} />
        </div>
        <button className="icon-btn" aria-label="Previous step" disabled={index === 0} onClick={() => move(index - 1)}><Icon name="back" /></button>
        <button className="icon-btn" aria-label="Next step" disabled={index === steps.length - 1} onClick={next}><Icon name="next" /></button>
      </div>
      <div className="progress-dots" role="img" aria-label={`Step ${index + 1} of ${steps.length}`}>
        {steps.map((s, i) => <i key={i} className={i === index ? 'now' : i < index || isDone(s, a) ? 'done' : ''} />)}
      </div>

      {step.type === 'warmup' && <Routine title="Warm-up" minutes={session.warmup.minutes} steps={session.warmup.steps} button="Start training" onNext={() => { unlockSound(); next(); }} />}
      {step.type === 'cooldown' && <Routine title="Cool-down" minutes={session.cooldown.minutes} steps={session.cooldown.steps} button="Finish workout" onNext={finish} />}
      {step.type === 'exercise' && <ExerciseStep key={step.planned + step.row.ex} app={app} a={a} step={step} next={next} upcoming={nameOf(steps[index + 1])} />}
      {step.type === 'cardio' && <CardioStep key={step.cardio.ex} app={app} a={a} step={step} next={next} />}

      <Sheet open={leaving} onClose={() => setLeaving(false)} title="Leave this workout?">
        <button className="btn block primary" onClick={() => { setLeaving(false); go('/'); }}>Pause and keep my sets</button>
        <button className="btn block" onClick={finish}>Finish now and save</button>
        <button className="btn block danger-btn" onClick={() => { setActive(null); replace('/'); }}>Delete this workout</button>
      </Sheet>
    </main>
  );
}

const nameOf = (s: Step | undefined) => (s?.type === 'exercise' ? getExercise(s.row.ex).name : s?.type === 'cardio' ? getExercise(s.cardio.ex).name : 'Cool-down');

function isDone(s: Step, a: ActiveSession): boolean {
  if (s.type === 'exercise') return s.skipped || (a.logs[s.row.ex]?.sets.length ?? 0) >= s.row.sets;
  if (s.type === 'cardio') return s.skipped || a.cardioSeconds >= s.cardio.minutes * 60;
  return false;
}

function Elapsed({ since }: { since: number }) {
  const now = useNow(true, 1000);
  return <div className="muted small num">{mmss((now - since) / 1000)}</div>;
}

function Routine({ title, minutes, steps, button, onNext }: { title: string; minutes: number; steps: string[]; button: string; onNext: () => void }) {
  return (
    <>
      <h1>{title}{minutes > 0 && <span className="muted" style={{ fontWeight: 500 }}> · {minutes} min</span>}</h1>
      <ol className="card" style={{ paddingLeft: 36 }}>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {title === 'Warm-up' && (
        <div className="note danger-bg small">
          <b>Stop and get medical help for chest pain, fainting or unusual breathlessness.</b>
        </div>
      )}
      <div className="action-bar low"><button className="btn primary big block" onClick={onNext}>{button}</button></div>
    </>
  );
}

function ExerciseStep({ app, a, step, next, upcoming }: { app: AppState; a: ActiveSession; step: Extract<Step, { type: 'exercise' }>; next: () => void; upcoming: string }) {
  const { row, planned, skipped } = step;
  const e = getExercise(row.ex);
  const timed = isTimed(e.id);
  const log: ExerciseLog = a.logs[e.id] ?? { exerciseId: e.id, sets: [] };
  const history = exerciseHistory(app, e.id);
  const suggestion = suggestionFor(app, a, row);
  const lastSet = log.sets[log.sets.length - 1];
  const [weight, setWeight] = useState(lastSet?.weight ?? suggestion.weight ?? 0);
  const [reps, setReps] = useState(lastSet?.reps ?? suggestion.reps);
  const [sheet, setSheet] = useState<'busy' | 'pain' | null>(null);
  const done = log.sets.length >= row.sets;

  if (skipped) {
    return (
      <>
        <h1>{e.name}</h1>
        <div className="note warn">Skipped today, because every option loads the joint that hurts.</div>
        <div className="action-bar low"><button className="btn primary big block" onClick={next}>Next: {upcoming}</button></div>
      </>
    );
  }

  const write = (sets: ExerciseLog['sets'], extra: Partial<ActiveSession> = {}) => patchActive({ logs: { ...a.logs, [e.id]: { ...log, sets } }, ...extra });
  const add = (r = reps) => {
    unlockSound();
    write([...log.sets, { weight: e.kind === 'load' ? weight : 0, reps: r }], { restUntil: Date.now() + row.rest * 1000, restTotal: row.rest });
  };
  const needsWeight = e.kind === 'load' && weight <= 0 && e.pattern !== 'single-leg';

  return (
    <>
      <div className="stack-s">
        <h1>{e.name}</h1>
        <p><b>{row.sets} {row.sets === 1 ? 'set' : 'sets'} of {row.reps} {unitOf(e.id)}</b>{e.loadNote === 'each side' && ' each side'}{e.loadNote?.includes('one arm') && ' each arm'}{e.pattern === 'single-leg' && ' each leg'}</p>
        <p className="muted small">RPE {row.rpe}. Rest {row.rest} seconds.</p>
        {planned !== e.id && <p className="small accent">Instead of {getExercise(planned).name.toLowerCase()}</p>}
      </div>
      <Video exerciseId={e.id} />

      <div className="card">
        <div className="row between small">
          <span className="muted">Last time</span>
          <span className="num strong right">{history[0] ? `${describe(history[0].log)} on ${shortDate(history[0].date)}` : 'No data yet'}</span>
        </div>
        <p>{suggestion.reason}</p>
        <div className="sets">
          {Array.from({ length: Math.max(row.sets, log.sets.length) }, (_, i) => {
            const s = log.sets[i];
            return s
              ? <div key={i} className="set-line num"><span>Set {i + 1}</span><span>{e.kind === 'load' && `${s.weight} kg × `}{s.reps}{timed && ' s'}</span><span className="good"><Icon name="check" size={20} /></span></div>
              : <div key={i} className="set-line todo num"><span>Set {i + 1}</span><span>{row.reps} {unitOf(e.id)}</span><span /></div>;
          })}
        </div>
        {log.sets.length > 0 && <button className="link small" onClick={() => write(log.sets.slice(0, -1), { restUntil: undefined })}>Undo last set</button>}
      </div>

      {done ? (
        <div className="card">
          <h3>How hard was the last set? (RPE)</h3>
          <div className="grid3" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }} role="radiogroup" aria-label="Effort">
            {[6, 7, 8, 9, 10].map((n) => (
              <button key={n} className="chip num" style={{ textAlign: 'center', padding: 8 }} role="radio" aria-checked={log.rpe === n} aria-label={rpeText[n]}
                onClick={() => patchActive({ logs: { ...a.logs, [e.id]: { ...log, rpe: n } } })}>{n}</button>
            ))}
          </div>
          <p className="muted small">{log.rpe ? rpeText[log.rpe] : `Target today: ${row.rpe}. Tap a number, so the app picks the right weight next time.`}</p>
        </div>
      ) : null}

      <div className="grid2 tight">
        <button className="btn" onClick={() => setSheet('busy')}><Icon name="swap" /> Machine busy</button>
        <button className="btn danger-btn" onClick={() => setSheet('pain')}><Icon name="alert" /> It hurts</button>
      </div>

      <details className="card">
        <summary>Form cues and mistakes</summary>
        <ul>{e.cues.map((c) => <li key={c}>{c}</li>)}</ul>
        <h3>Avoid</h3>
        <ul>{e.mistakes.map((c) => <li key={c}>{c}</li>)}</ul>
      </details>

      <div className="action-bar low">
        <div>
          <Rest a={a} sound={app.settings.sound} />
          {!done && (
            <div className="steppers">
              {e.kind === 'load' && <Stepper label="weight" unit={`kg${e.loadNote && e.loadNote !== 'each side' ? ` ${e.loadNote}` : ''}`} value={weight} step={e.step} onChange={setWeight} />}
              <Stepper label={unitOf(e.id)} unit={unitOf(e.id)} value={reps} step={timed ? 5 : 1} onChange={setReps} min={1} />
            </div>
          )}
          {done ? <button className="btn primary big block" onClick={next}>Next: {upcoming}</button>
            : timed ? <Hold seconds={reps} label={`Set ${log.sets.length + 1}`} sound={app.settings.sound} onDone={add} />
              : <button className="btn primary big block" disabled={needsWeight} onClick={() => add()}>{needsWeight ? 'Set a weight first' : `Log set ${log.sets.length + 1}`}</button>}
        </div>
      </div>

      <Sheet open={sheet === 'busy'} onClose={() => setSheet(null)} title="Use another exercise">
        <p className="muted">Same muscles, different equipment. Your sets stay saved.</p>
        {[...new Set([e.alts.busy, e.alts.pain, planned])].filter((id) => id !== e.id && !stepsOf(a).some((s) => s.type === 'exercise' && s.row.ex === id)).map((id) => (
          <button key={id} className="btn block" style={{ justifyContent: 'space-between', textAlign: 'left' }} onClick={() => { setSheet(null); patchActive({ swaps: { ...a.swaps, [planned]: id }, restUntil: undefined }); }}>
            <span>{getExercise(id).name}<br /><span className="small muted" style={{ fontWeight: 400 }}>{getExercise(id).equipment}</span></span><Icon name="next" />
          </button>
        ))}
        <button className="btn block ghost" onClick={() => { setSheet(null); next(); }}>Skip it and move on</button>
      </Sheet>
      <PainSheet open={sheet === 'pain'} onClose={() => setSheet(null)} likely={e.joints} onPick={(j) => {
        setSheet(null);
        logPain(a, j, planned);
        toast(`${jointNames[j]} pain logged. Exercises swapped.`);
      }} />
    </>
  );
}

const describe = (l: ExerciseLog) => {
  const w = Math.max(...l.sets.map((s) => s.weight));
  const reps = l.sets.map((s) => s.reps).join(', ');
  return w > 0 ? `${w} kg × ${reps}` : `${reps}${isTimed(l.exerciseId) ? ' s' : ' reps'}`;
};

function PainSheet({ open, onClose, likely, onPick }: { open: boolean; onClose: () => void; likely: Joint[]; onPick: (j: Joint) => void }) {
  const all = Object.keys(jointNames) as Joint[];
  return (
    <Sheet open={open} onClose={onClose} title="Where does it hurt?">
      <div className="note danger-bg small"><b>Chest pain, fainting or unusual breathlessness? Stop now and get medical help. In Morocco call 141 (SAMU) or 150 (ambulance).</b></div>
      <div className="grid2">
        {[...likely, ...all.filter((j) => !likely.includes(j))].map((j) => <button key={j} className="btn" onClick={() => onPick(j)}>{jointNames[j]}</button>)}
      </div>
      <p className="small muted">The app swaps this exercise and every other one that loads the same joint, also in your next sessions. Tired or burning muscles are normal and need no swap.</p>
    </Sheet>
  );
}

function Rest({ a, sound }: { a: ActiveSession; sound: boolean }) {
  const until = a.restUntil ?? 0;
  const now = useNow(until > 0);
  const left = (until - now) / 1000;
  const fired = useRef(0);
  useEffect(() => {
    if (until > 0 && left <= 0 && fired.current !== until) {
      fired.current = until;
      // Do not ring when the app was closed and the rest ended long ago
      if (left > -5) beep(3, sound);
      patchActive({ restUntil: undefined });
    }
  }, [until, left, sound]);
  if (until === 0 || left <= 0) return null;
  const total = a.restTotal ?? 60;
  return (
    <div className="rest" role="timer" aria-label="Rest timer">
      <div className="fill" style={{ width: `${Math.min(100, (left / total) * 100)}%` }} />
      <span className="strong">Rest</span>
      <strong className="num">{mmss(Math.ceil(left))}</strong>
      <button className="btn" onClick={() => patchActive({ restUntil: until + 30_000, restTotal: Math.max(total, left + 30) })}>+30 s</button>
      <button className="btn" onClick={() => patchActive({ restUntil: undefined })}>Skip</button>
    </div>
  );
}

/** Countdown for planks, carries and stretches. Logs the set by itself. */
function Hold({ seconds, label, sound, onDone }: { seconds: number; label: string; sound: boolean; onDone: (seconds: number) => void }) {
  const [start, setStart] = useState<number | null>(null);
  const now = useNow(start !== null);
  const elapsed = start === null ? 0 : (now - start) / 1000;
  const finished = start !== null && elapsed >= seconds;
  useEffect(() => {
    if (!finished) return;
    beep(2, sound);
    setStart(null);
    onDone(seconds);
  }, [finished]); // eslint-disable-line
  if (start === null) return <button className="btn primary big block" onClick={() => { unlockSound(); patchActive({ restUntil: undefined }); setStart(Date.now()); }}>{label}: start {seconds} s</button>;
  return <button className="btn primary big block num" onClick={() => { setStart(null); onDone(Math.max(1, Math.round(elapsed))); }}>{mmss(Math.ceil(seconds - elapsed))} · Stop here</button>;
}

function CardioStep({ app, a, step, next }: { app: AppState; a: ActiveSession; step: Extract<Step, { type: 'cardio' }>; next: () => void }) {
  const c: CardioBlock = step.cardio;
  const e = getExercise(c.ex);
  const [run, setRun] = useState<{ at: number; from: number } | null>(null);
  const [sheet, setSheet] = useState<'busy' | 'pain' | null>(null);
  const now = useNow(run !== null, 500);
  const elapsed = run ? run.from + (now - run.at) / 1000 : a.cardioSeconds;
  const phase = cardioPhase(c, elapsed);
  const key = `${phase.label}${phase.round ?? ''}`;
  const before = useRef(key);
  const latest = useRef(elapsed);
  latest.current = elapsed;

  useEffect(() => {
    if (run && before.current !== key) beep(phase.label === 'Hard' ? 3 : 2, app.settings.sound);
    before.current = key;
  }, [key]); // eslint-disable-line
  // Save the time every 10 seconds, and when leaving the screen
  const tick = Math.floor(elapsed / 10);
  useEffect(() => { if (run) patchActive({ cardioSeconds: latest.current }); }, [tick]); // eslint-disable-line
  useEffect(() => () => { patchActive({ cardioSeconds: latest.current }); }, []);
  const pause = () => { patchActive({ cardioSeconds: elapsed }); setRun(null); };

  if (step.skipped) {
    return (
      <>
        <h1>{e.name}</h1>
        <div className="note warn">Skipped today, because every machine loads the joint that hurts.</div>
        <div className="action-bar low"><button className="btn primary big block" onClick={next}>Next</button></div>
      </>
    );
  }
  const complete = elapsed >= c.minutes * 60;
  return (
    <>
      <div className="stack-s">
        <h1>{e.name}</h1>
        <p><b>{c.minutes} minutes{c.type === 'intervals' && `: ${c.rounds} × ${mmss(c.workSec!)} hard, ${mmss(c.easySec!)} easy`}</b></p>
        <p className="muted small">{c.type === 'intervals' ? `Hard parts: ${hardText(c.rpe)}. Easy parts: recover.` : effortText(c.rpe)}</p>
        {step.planned !== c.ex && <p className="small accent">Instead of {getExercise(step.planned).name.toLowerCase()}</p>}
      </div>
      <div className="card" style={{ textAlign: 'center', padding: '24px 16px' }}>
        <h2 className={phase.label === 'Hard' ? 'accent' : ''}>{phase.label}{phase.round ? ` · round ${phase.round} of ${c.rounds}` : ''}</h2>
        <div className="clock num" role="timer">{mmss(phase.left)}</div>
        <p className="muted num">{mmss(elapsed)} of {mmss(c.minutes * 60)}</p>
      </div>
      <Video exerciseId={e.id} />
      <div className="grid2 tight">
        <button className="btn" onClick={() => setSheet('busy')}><Icon name="swap" /> Machine busy</button>
        <button className="btn danger-btn" onClick={() => setSheet('pain')}><Icon name="alert" /> It hurts</button>
      </div>
      <details className="card"><summary>Form cues and mistakes</summary><ul>{e.cues.map((x) => <li key={x}>{x}</li>)}</ul><h3>Avoid</h3><ul>{e.mistakes.map((x) => <li key={x}>{x}</li>)}</ul></details>
      <div className="action-bar low">
        {complete ? <button className="btn primary big block" onClick={() => { setRun(null); next(); }}>Next</button> : (
          <div className="grid2">
            <button className="btn big primary" onClick={() => { unlockSound(); if (run) pause(); else setRun({ at: Date.now(), from: a.cardioSeconds }); }}>{run ? 'Pause' : elapsed > 0 ? 'Continue' : 'Start timer'}</button>
            <button className="btn big" onClick={() => { pause(); next(); }}>{elapsed > 0 ? 'Stop here' : 'Skip'}</button>
          </div>
        )}
      </div>
      <Sheet open={sheet === 'busy'} onClose={() => setSheet(null)} title="Use another machine">
        {['stationary-bike', 'elliptical', 'incline-walk', 'rower', 'outdoor-walk'].filter((id) => id !== c.ex && !(id === 'rower' && a.week < 5)).map((id) => (
          <button key={id} className="btn block" onClick={() => { setSheet(null); pause(); patchActive({ cardioSeconds: elapsed, swaps: { ...a.swaps, [step.planned]: id } }); }}>{getExercise(id).name}</button>
        ))}
      </Sheet>
      <PainSheet open={sheet === 'pain'} onClose={() => setSheet(null)} likely={e.joints} onPick={(j) => {
        setSheet(null);
        setRun(null);
        logPain({ ...a, cardioSeconds: elapsed }, j, step.planned);
        toast(`${jointNames[j]} pain logged. Exercises swapped.`);
      }} />
    </>
  );
}

