import type { SessionId } from '../data/types';
import { phases, routines, weeks } from '../data/program';
import { getExercise } from '../data/exercises';
import { go, Header, mmss, thousands, toast, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { effortText, hardText } from '../logic/cardio';
import { addDays, dayNames, longDate, shortDate, weekday } from '../logic/dates';
import { getSessionById, isRamadan, phaseOf, programEnd, weekInfo, weekNumber, weekStart, type Session } from '../logic/program';
import { extraQuota, kcalTarget, stepsFor, variantFor, weekPlanFor } from '../store/select';
import { deleteSession, useApp } from '../store/store';
import { freeDateFor, markDone, startSession } from '../store/workout';

export function Plan() {
  const s = useApp();
  const today = useToday();
  const start = s.settings.startDate;
  const now = weekNumber(today, start);
  return (
    <main className="screen">
      <Header title="16-week plan" sub={`${shortDate(start)} to ${shortDate(programEnd(start))}. Tap a week.`} />
      <div className="legend"><span><i style={{ height: 12, border: 0, borderRadius: 4, background: 'var(--good)' }} />Done</span><span><i style={{ height: 12, border: 0, borderRadius: 4, background: 'var(--line)' }} />Lifting</span><span><i style={{ height: 12, border: 0, borderRadius: 4, background: 'var(--raised)' }} />Cardio or walk</span></div>
      {phases.map((p) => (
        <section key={p.number} className="card">
          <div className="stack-s"><h2>Phase {p.number}: {p.name}</h2><p className="muted small">{p.goal}</p></div>
          <div className="divide">
            {p.weeks.map((w) => {
              const plan = weekPlanFor(s, w, today);
              const ramadan = plan.days.some((d) => isRamadan(d.date, s.settings.ramadan));
              return (
                <a key={w} className={`week-row${w === now ? ' current' : ''}`} href={`#/plan/${w}`} aria-label={`Week ${w}, ${weekInfo(w).title}`}>
                  <b className="num">{w}</b>
                  <span className="stack-s">
                    <span className="small">{weekInfo(w).title}{ramadan && <span className="muted"> · Ramadan</span>}</span>
                    <span className="week-dots">
                      {plan.days.map((d, i) => {
                        const lift = p.sessions[i].kind === 'lift';
                        return <i key={d.date} className={`${d.status === 'done' ? 'done' : lift ? 'lift' : ''}${d.date === today ? ' today' : ''}`} />;
                      })}
                    </span>
                  </span>
                  <Icon name="next" size={20} />
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}

export function Week({ week }: { week: number }) {
  const s = useApp();
  const today = useToday();
  const info = weeks[week - 1];
  const plan = weekPlanFor(s, week, today);
  const start = weekStart(week, s.settings.startDate);
  const quota = extraQuota(s, week, today);
  const checkin = s.checkins.find((c) => c.week === week);
  return (
    <main className="screen">
      <Header back="/plan" title={`Week ${week}: ${info.title}`} sub={`${shortDate(start)} to ${shortDate(addDays(start, 6))}. Phase ${phaseOf(week).number}, ${phaseOf(week).name}.`} />
      {info.lighter && <div><span className="tag light">Lighter week</span></div>}
      <p>{info.note}</p>
      <section className="card">
        <div className="grid2">
          <div className="stat"><b className="num">{thousands(kcalTarget(s, week))}</b><span>kcal a day</span></div>
          <div className="stat"><b className="num">{thousands(stepsFor(s, week))}</b><span>steps a day</span></div>
        </div>
        {quota > 0 && <p className="small muted">Up to {quota} optional easy cardio sessions this week.</p>}
      </section>
      <section className="card flush">
        <div className="divide">
          {plan.days.map((d) => {
            const session = d.sessionId ? getSessionById(week, d.sessionId, variantFor(s, d.date)) : null;
            const label = d.status === 'done' ? 'Done' : d.status === 'missed' ? 'Missed' : d.date === today ? 'Today' : '';
            return (
              <button key={d.date} className="item" disabled={!session} onClick={() => session && go(`/session/${week}/${session.id}`)}>
                <span className="grow">
                  <span className="small muted">{dayNames[weekday(d.date)]} {shortDate(d.date)}</span><br />
                  <span className={`strong${d.status === 'missed' ? ' muted' : ''}`}>{session ? session.name : 'Free'}</span>
                  {session && d.status !== 'missed' && <span className="muted small num"> · {session.minutes} min</span>}
                </span>
                {label && <span className={`tag${d.status === 'done' ? ' on' : d.date === today ? ' light' : ''}`}>{label}</span>}
                {session && <Icon name="next" size={20} />}
              </button>
            );
          })}
        </div>
      </section>
      {plan.dropped.length > 0 && (
        <div className="note small">
          <b>Missed days moved the plan forward.</b>
          <p>No room left this week for: {plan.dropped.map((id) => phaseOf(week).sessions.find((x) => x.id === id)!.name.toLowerCase()).join(', ')}. The easiest sessions drop out first. Next week starts as planned.</p>
        </div>
      )}
      {checkin && <a className="link" href={`#/checkin/${week}`}>See this week’s check-in <Icon name="next" size={20} /></a>}
      <div className="grid2">
        <button className="btn" disabled={week === 1} onClick={() => go(`/plan/${week - 1}`)}>Week {week - 1 || ''}</button>
        <button className="btn" disabled={week === 16} onClick={() => go(`/plan/${week + 1}`)}>Week {week < 16 ? week + 1 : ''}</button>
      </div>
    </main>
  );
}

export function SessionPage({ week, id }: { week: number; id: SessionId }) {
  const s = useApp();
  const today = useToday();
  const plan = weekPlanFor(s, week, today);
  const day = plan.days.find((d) => d.sessionId === id && d.status !== 'missed') ?? plan.days.find((d) => d.sessionId === id);
  const date = day?.date ?? addDays(weekStart(week, s.settings.startDate), phaseOf(week).sessions.findIndex((x) => x.id === id));
  const variant = variantFor(s, date);
  const session = getSessionById(week, id, variant);
  const log = s.sessions.find((x) => x.week === week && x.sessionId === id);
  const thisWeek = weekNumber(today, s.settings.startDate) === week;
  const doneDate = freeDateFor(s, week, id, today);
  const canStart = !log && thisWeek && !s.active;
  const timed = (ex: string) => ['time', 'mobility'].includes(getExercise(ex).kind);
  const start = (v: typeof variant) => { startSession(today, week, id, v); go('/workout'); };
  return (
    <main className={`screen${canStart ? ' with-bar' : ''}`}>
      <Header back title={session.name} sub={`Week ${week}, ${longDate(log?.date ?? date)}. About ${session.minutes} minutes.`} />
      <p>{session.focus}.{variant !== 'full' && ' Ramadan version with less volume.'}</p>
      {log && (
        <section className="card">
          <div className="row between"><h2>What you did</h2><span className="tag on">Done</span></div>
          {log.exercises.length > 0 && <table className="num small"><tbody>{log.exercises.map((e) => <tr key={e.exerciseId}><td>{getExercise(e.exerciseId).name}</td><td>{e.sets.map((x) => (x.weight ? `${x.weight}×${x.reps}` : x.reps)).join(', ')}</td></tr>)}</tbody></table>}
          {log.cardioMinutes && <p className="small">Cardio: {log.cardioMinutes} minutes</p>}
          {log.exercises.length === 0 && !log.cardioMinutes && <p className="muted small">Marked as done without details.</p>}
          <button className="link small danger" onClick={() => { deleteSession(log.id); toast('Session removed'); }}>Remove this entry</button>
        </section>
      )}
      <Block title="Warm-up" session={session} part="warmup" />
      {session.cardio && (
        <section className="card">
          <h2>Cardio</h2>
          <a className="item" href={`#/exercise/${session.cardio.ex}`} style={{ padding: 0 }}>
            <div className="grow">
              <div className="strong">{getExercise(session.cardio.ex).name}, {session.cardio.minutes} min</div>
              {session.cardio.type === 'intervals' && <div className="small num">{session.cardio.rounds} rounds: {mmss(session.cardio.workSec!)} hard, {mmss(session.cardio.easySec!)} easy</div>}
              <div className="small muted">{session.cardio.type === 'intervals' ? `Hard parts: ${hardText(session.cardio.rpe)}.` : effortText(session.cardio.rpe)}</div>
            </div><Icon name="next" size={20} />
          </a>
        </section>
      )}
      {session.rows.length > 0 && (
        <section className="card flush" style={{ paddingTop: 14 }}>
          <h2>{session.kind === 'lift' ? 'Exercises' : session.kind === 'recovery' ? 'Mobility' : 'Core'}</h2>
          <div className="divide">
            {session.rows.map((r) => (
              <a key={r.ex} className="item" href={`#/exercise/${r.ex}`}>
                <div className="grow">
                  <div className="strong">{getExercise(r.ex).name}</div>
                  <div className="small num">{r.sets} × {r.reps} {timed(r.ex) ? 'seconds' : 'reps'}</div>
                  <div className="small muted num">{session.kind === 'recovery' ? 'Gentle stretch, no pain' : `RPE ${r.rpe}, rest ${r.rest} s`}</div>
                </div>
                <Icon name="next" size={20} />
              </a>
            ))}
          </div>
        </section>
      )}
      <Block title="Cool-down" session={session} part="cooldown" />
      {!log && doneDate && (
        <button className="btn ghost" onClick={() => { markDone(doneDate, week, id, variant); toast(`Marked as done on ${longDate(doneDate)}`); }}>I did this without the app</button>
      )}
      {canStart && (
        <div className="action-bar">
          <div className="grid2" style={{ gridTemplateColumns: '1fr 2fr' }}>
            <button className="btn big" onClick={() => start('minimum')}>20 min</button>
            <button className="btn primary big" onClick={() => start(variant)}><Icon name="play" /> Start</button>
          </div>
        </div>
      )}
    </main>
  );
}

function Block({ title, session, part }: { title: string; session: Session; part: 'warmup' | 'cooldown' }) {
  const r = session[part] ?? routines['none:warmup'];
  return (
    <section className="card">
      <h2>{title}{r.minutes > 0 && <span className="muted" style={{ fontWeight: 500 }}> · {r.minutes} min</span>}</h2>
      <ul>{r.steps.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );
}
