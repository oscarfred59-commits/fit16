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
import { comma, dec, ltr, t } from '../i18n';
import { tx } from '../i18n/tx';

export function Plan() {
  const s = useApp();
  const today = useToday();
  const start = s.settings.startDate;
  const now = weekNumber(today, start);
  return (
    <main className="screen">
      <Header title={t('16-week plan')} sub={t('{0} to {1}. Tap a week.', shortDate(start), shortDate(programEnd(start)))} />
      <div className="legend"><span>{tx('{0}Done', <i style={{ height: 12, border: 0, borderRadius: 4, background: 'var(--good)' }} />)}</span><span>{tx('{0}Lifting', <i style={{ height: 12, border: 0, borderRadius: 4, background: 'var(--line)' }} />)}</span><span>{tx('{0}Cardio or walk', <i style={{ height: 12, border: 0, borderRadius: 4, background: 'var(--raised)' }} />)}</span></div>
      {phases.map((p) => (
        <section key={p.number} className="card">
          <div className="stack-s"><h2>{tx('Phase {0}: {1}', p.number, t(p.name))}</h2><p className="muted small">{t(p.goal)}</p></div>
          <div className="divide">
            {p.weeks.map((w) => {
              const plan = weekPlanFor(s, w, today);
              const ramadan = plan.days.some((d) => isRamadan(d.date, s.settings.ramadan));
              return (
                <a key={w} className={`week-row${w === now ? ' current' : ''}`} href={`#/plan/${w}`} aria-label={t('Week {0}, {1}', w, t(weekInfo(w).title))}>
                  <b className="num">{w}</b>
                  <span className="stack-s">
                    <span className="small">{t(weekInfo(w).title)}{ramadan && <span className="muted">{t('· Ramadan')}</span>}</span>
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
      <Header back="/plan" title={t('Week {0}: {1}', week, t(info.title))} sub={t('{0} to {1}. Phase {2}, {3}.', shortDate(start), shortDate(addDays(start, 6)), phaseOf(week).number, t(phaseOf(week).name))} />
      {info.lighter && <div><span className="tag light">{t('Lighter week')}</span></div>}
      <p>{t(info.note)}</p>
      <section className="card">
        <div className="grid2">
          <div className="stat"><b className="num">{thousands(kcalTarget(s, week))}</b><span>{t('kcal a day')}</span></div>
          <div className="stat"><b className="num">{thousands(stepsFor(s, week))}</b><span>{t('steps a day')}</span></div>
        </div>
        {quota > 0 && <p className="small muted">{tx('Up to {0} optional easy cardio sessions this week.', quota)}</p>}
      </section>
      <section className="card flush">
        <div className="divide">
          {plan.days.map((d) => {
            const session = d.sessionId ? getSessionById(week, d.sessionId, variantFor(s, d.date)) : null;
            const label = d.status === 'done' ? t('Done') : d.status === 'missed' ? t('Missed') : d.date === today ? t('Today') : '';
            return (
              <button key={d.date} className="item" disabled={!session} onClick={() => session && go(`/session/${week}/${session.id}`)}>
                <span className="grow">
                  <span className="small muted">{dayNames[weekday(d.date)]} {shortDate(d.date)}</span><br />
                  <span className={`strong${d.status === 'missed' ? ' muted' : ''}`}>{session ? t(session.name) : t('Free')}</span>
                  {session && d.status !== 'missed' && <span className="muted small num">{tx('· {0} min', session.minutes)}</span>}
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
          <b>{t('Missed days moved the plan forward.')}</b>
          <p>{tx('No room left this week for: {0}. The easiest sessions drop out first. Next week starts as planned.', plan.dropped.map((id) => t(phaseOf(week).sessions.find((x) => x.id === id)!.name).toLowerCase()).join(comma()))}</p>
        </div>
      )}
      {checkin && <a className="link" href={`#/checkin/${week}`}>{tx('See this week’s check-in {0}', <Icon name="next" size={20} />)}</a>}
      <div className="grid2">
        <button className="btn" disabled={week === 1} onClick={() => go(`/plan/${week - 1}`)}>{t('Week {0}', week - 1 || '')}</button>
        <button className="btn" disabled={week === 16} onClick={() => go(`/plan/${week + 1}`)}>{tx('Week {0}', week < 16 ? week + 1 : '')}</button>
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
      <Header back title={t(session.name)} sub={t('Week {0}, {1}. About {2} minutes.', week, longDate(log?.date ?? date), session.minutes)} />
      <p>{t(session.focus)}.{variant !== 'full' && ` ${t('Ramadan version with less volume.')}`}</p>
      {log && (
        <section className="card">
          <div className="row between"><h2>{t('What you did')}</h2><span className="tag on">{t('Done')}</span></div>
          {log.exercises.length > 0 && <table className="num small"><tbody>{log.exercises.map((e) => <tr key={e.exerciseId}><td>{t(getExercise(e.exerciseId).name)}</td><td>{e.sets.map((x) => (x.weight ? ltr(`${dec(x.weight)}×${x.reps}`) : x.reps)).join(', ')}</td></tr>)}</tbody></table>}
          {log.cardioMinutes && <p className="small">{tx('Cardio: {0} minutes', log.cardioMinutes)}</p>}
          {log.exercises.length === 0 && !log.cardioMinutes && <p className="muted small">{t('Marked as done without details.')}</p>}
          <button className="link small danger" onClick={() => { deleteSession(log.id); toast(t('Session removed')); }}>{t('Remove this entry')}</button>
        </section>
      )}
      <Block title={t('Warm-up')} session={session} part="warmup" />
      {session.cardio && (
        <section className="card">
          <h2>{t('Cardio')}</h2>
          <a className="item" href={`#/exercise/${session.cardio.ex}`} style={{ padding: 0 }}>
            <div className="grow">
              <div className="strong">{tx('{0}, {1} min', t(getExercise(session.cardio.ex).name), session.cardio.minutes)}</div>
              {session.cardio.type === 'intervals' && <div className="small num">{tx('{0} rounds: {1} hard, {2} easy', session.cardio.rounds, mmss(session.cardio.workSec!), mmss(session.cardio.easySec!))}</div>}
              <div className="small muted">{session.cardio.type === 'intervals' ? t('Hard parts: {0}.', hardText(session.cardio.rpe)) : effortText(session.cardio.rpe)}</div>
            </div><Icon name="next" size={20} />
          </a>
        </section>
      )}
      {session.rows.length > 0 && (
        <section className="card flush" style={{ paddingTop: 14 }}>
          <h2>{session.kind === 'lift' ? t('Exercises') : session.kind === 'recovery' ? t('Mobility') : t('Core')}</h2>
          <div className="divide">
            {session.rows.map((r) => (
              <a key={r.ex} className="item" href={`#/exercise/${r.ex}`}>
                <div className="grow">
                  <div className="strong">{t(getExercise(r.ex).name)}</div>
                  <div className="small num">{r.sets} × {r.reps} {timed(r.ex) ? 'seconds' : 'reps'}</div>
                  <div className="small muted num">{session.kind === 'recovery' ? t('Gentle stretch, no pain') : t('RPE {0}, rest {1} s', r.rpe, r.rest)}</div>
                </div>
                <Icon name="next" size={20} />
              </a>
            ))}
          </div>
        </section>
      )}
      <Block title={t('Cool-down')} session={session} part="cooldown" />
      {!log && doneDate && (
        <button className="btn ghost" onClick={() => { markDone(doneDate, week, id, variant); toast(t('Marked as done on {0}', longDate(doneDate))); }}>{t('I did this without the app')}</button>
      )}
      {canStart && (
        <div className="action-bar">
          <div className="grid2" style={{ gridTemplateColumns: '1fr 2fr' }}>
            <button className="btn big" onClick={() => start('minimum')}>{t('20 min')}</button>
            <button className="btn primary big" onClick={() => start(variant)}>{tx('{0} Start', <Icon name="play" />)}</button>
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
      <h2>{title}{r.minutes > 0 && <span className="muted" style={{ fontWeight: 500 }}>{tx('· {0} min', r.minutes)}</span>}</h2>
      <ul>{r.steps.map((x) => <li key={x}>{t(x)}</li>)}</ul>
    </section>
  );
}
