import { useState, type ReactNode } from 'react';
import { supplements } from '../data/supplements';
import { getExercise } from '../data/exercises';
import { Bar, Check, fmtKg, go, Header, NumberField, Sheet, thousands, toast, useNow, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { waterTarget } from '../logic/calories';
import { daysBetween, longDate, shortDate, dayNames } from '../logic/dates';
import { jointNames } from '../logic/names';
import { canFinishExtra, getSessionById, isRamadan, phaseOf, trainingTime, weekInfo, weekNumber } from '../logic/program';
import { slotInfo, slotTime } from '../logic/menu';
import { warningsFor } from '../logic/supplements';
import { extraQuota, menuFor, openCheckIn, planningWeight, slotNutrition, stepsFor, variantFor, weekPlanFor, proteinFor } from '../store/select';
import { setPain, updateDay, useApp } from '../store/store';
import type { AppState } from '../store/types';
import { startSession } from '../store/workout';
import { comma, dec, t } from '../i18n';
import { tx } from '../i18n/tx';

export function Today() {
  const s = useApp();
  const today = useToday();
  const week = weekNumber(today, s.settings.startDate);
  const begin = (id: Parameters<typeof startSession>[2], variant: Parameters<typeof startSession>[3]) => { startSession(today, week, id, variant); go('/workout'); };

  if (week === 0) return <BeforeStart s={s} today={today} />;
  if (week > 16) return <Finished s={s} today={today} />;

  const plan = weekPlanFor(s, week, today);
  const day = plan.days.find((d) => d.date === today)!;
  const variant = variantFor(s, today);
  const session = day.sessionId ? getSessionById(week, day.sessionId, variant) : null;
  const done = day.status === 'done';
  const fasting = isRamadan(today, s.settings.ramadan);

  return (
    <main className={`screen${(session && !done) || s.active ? ' with-bar' : ''}`}>
      <Header title={longDate(today)} sub={t('Week {0} of 16, {1}. Phase {2}: {3}.', week, t(weekInfo(week).title).toLowerCase(), phaseOf(week).number, t(phaseOf(week).name))} />
      <Banners s={s} today={today} />

      {session && (
        <section className="card hero">
          <div className="row between top">
            <div className="stack-s">
              <h2>{t(session.name)}</h2>
              <p className="muted">{t(session.focus)}</p>
            </div>
            {done ? <span className="tag on">{t('Done')}</span> : session.lighter ? <span className="tag light">{t('Lighter week')}</span> : null}
          </div>
          <p className="num">{tx('{0} at {1}{2}', <b className="hero-min">{tx('{0} min', session.minutes)}</b>, trainingTime(today, s.settings.ramadan), fasting && (s.settings.ramadan.when === 'before' ? t(', light, just before iftar') : t(', after iftar')))}</p>
          {day.moved && !done && <p className="small accent">{t('Moved here from {0}. Your plan continues from here.', t(dayNames[phaseOf(week).sessions.findIndex((x) => x.id === day.sessionId)]))}</p>}
          <p className="small muted">{[...(session.cardio ? [t('{0}, {1} min', t(getExercise(session.cardio.ex).name), session.cardio.minutes)] : []), ...session.rows.map((r) => t(getExercise(r.ex).name))].join(comma())}</p>
          <div className="row wrap">
            <button className="btn grow" onClick={() => go(`/session/${week}/${session.id}`)}>{t('See details')}</button>
            {!done && !s.active && <button className="btn grow" onClick={() => begin(session.id, 'minimum')}>{t('Minimum day, 20 min')}</button>}
          </div>
          {fasting && !done && <p className="small muted">{t('Stop if you feel dizzy, and break your fast if you feel unwell.')}</p>}
        </section>
      )}
      {!session && <section className="card"><h2>{t('Free day')}</h2><p className="muted">{t('Your training for this week is done. Walk and rest.')}</p></section>}

      <ExtraCard s={s} today={today} week={week} lower={day.sessionId?.startsWith('lower') ?? false} onStart={() => begin('extra', 'full')} />
      <Tiles s={s} today={today} week={week} training={session?.kind === 'lift'} />
      <Meals s={s} today={today} />
      <Supplements s={s} today={today} />
      <a className="link small" href="#/safety">{tx('{0} When to stop training and get help', <Icon name="alert" size={20} />)}</a>

      {s.active ? (
        <div className="action-bar"><button className="btn primary big block" onClick={() => go('/workout')}>{t('Continue workout')}</button></div>
      ) : session && !done && (
        <div className="action-bar"><button className="btn primary big block" onClick={() => begin(session.id, variant)}>{tx('{0} Start {1}', <Icon name="play" />, t(session.name))}</button></div>
      )}
    </main>
  );
}

function Banners({ s, today }: { s: AppState; today: string }) {
  const due = openCheckIn(s, today);
  const oldest = s.settings.lastBackup ?? s.profile?.createdOn ?? today;
  const backupLate = daysBetween(oldest, today) > 10;
  return (
    <>
      {s.profile?.conditions.includes('pregnant') && (
        <section className="note danger-bg">
          <h3>{t('This plan is not made for pregnancy')}</h3>
          <p className="small">{t('The app no longer cuts your calories. Ask your doctor or midwife which training and food is right for you now.')}</p>
        </section>
      )}
      {due !== null && (
        <section className="note warn">
          <h3>{tx('Week {0} check-in', due)}</h3>
          <p className="small">{t('Two minutes: weight, waist, sleep and energy. Then the app sets next week.')}</p>
          <button className="btn primary" onClick={() => go(`/checkin/${due}`)}>{t('Do the check-in')}</button>
        </section>
      )}
      {s.pain.map((p) => {
        const long = daysBetween(p.since, today) >= 14;
        return (
          <section key={p.joint} className="note danger-bg">
            <h3>{tx('{0} pain since {1}', t(jointNames[p.joint]), shortDate(p.since))}</h3>
            <p className="small">{long ? t('It has lasted 2 weeks or more. See a doctor or physiotherapist.') : t('Exercises that load it are swapped. See a doctor if it is sharp, swollen, or not better in 2 weeks.')}</p>
            <button className="btn" onClick={() => { setPain(s.pain.filter((x) => x.joint !== p.joint)); toast(t('Good. Your normal exercises are back.')); }}>{t('The pain is gone')}</button>
          </section>
        );
      })}
      {backupLate && (
        <section className="note">
          <h3>{t('Save a backup')}</h3>
          <p className="small">{t('Your data is only on this phone. Export a copy to keep it safe.')}</p>
          <button className="btn" onClick={() => go('/settings')}>{t('Open backup')}</button>
        </section>
      )}
    </>
  );
}

function ExtraCard({ s, today, week, lower, onStart }: { s: AppState; today: string; week: number; lower: boolean; onStart: () => void }) {
  const now = new Date(useNow(true, 30_000));
  const quota = extraQuota(s, week, today);
  const used = s.sessions.filter((x) => x.week === week && x.sessionId === 'extra');
  if (quota === 0 || used.length >= quota || used.some((x) => x.date === today) || lower) return null;
  const canStart = canFinishExtra(now.getHours() * 60 + now.getMinutes());
  return (
    <section className="card">
      <h2>{t('Optional: extra easy cardio')}</h2>
      <p className="muted">{tx('35 minutes on the bike, after your workout or later this morning. {0} left this week. Skip it if you feel tired.', quota - used.length)}</p>
      <button className="btn" disabled={!canStart || Boolean(s.active)} onClick={onStart}>{canStart ? t('Start extra cardio') : t('Too late today: it must end before 13:00')}</button>
    </section>
  );
}

function Tiles({ s, today, week, training }: { s: AppState; today: string; week: number; training: boolean }) {
  const [open, setOpen] = useState<'weight' | 'steps' | null>(null);
  const [value, setValue] = useState<number>();
  const day = s.days[today];
  const steps = stepsFor(s, week);
  const water = waterTarget(s.profile ? planningWeight(s, s.profile, week) : 80, training);
  const show = (x: 'weight' | 'steps') => { setValue(x === 'weight' ? day?.weight : day?.steps); setOpen(x); };
  const valid = value !== undefined && (open === 'weight' ? value >= 40 && value <= 250 : value >= 0 && value <= 100_000);
  return (
    <section className="card flush">
      <Line title={t('Morning weight')} value={day?.weight ? fmtKg(day.weight) : t('Not logged')} action={<button className="btn" onClick={() => show('weight')}>{day?.weight ? t('Change') : t('Add')}</button>} />
      <Line title={t('Steps')} value={t('{0} of {1}', thousands(day?.steps ?? 0), thousands(steps))} bar={<Bar label={t('Steps')} value={day?.steps ?? 0} max={steps} />} action={<button className="btn" onClick={() => show('steps')}>{day?.steps ? t('Change') : t('Add')}</button>} />
      <Line title={t('Water')} value={t('{0} of {1} litres', dec((day?.water ?? 0) / 1000), dec(water / 1000))} bar={<Bar label={t('Water')} value={day?.water ?? 0} max={water} />}
        action={<div className="row" style={{ gap: 6 }}>
          <button className="icon-btn" aria-label={t('Remove a glass')} disabled={!day?.water} onClick={() => updateDay(today, (d) => ({ water: Math.max(0, (d.water ?? 0) - 250) }))}><Icon name="minus" /></button>
          <button className="icon-btn" aria-label={t('Add a glass of 250 ml')} onClick={() => updateDay(today, (d) => ({ water: (d.water ?? 0) + 250 }))}><Icon name="plus" /></button>
        </div>} />
      <Sheet open={open !== null} onClose={() => setOpen(null)} title={open === 'weight' ? t('Morning weight') : t('Steps today')}>
        <NumberField label={open === 'weight' ? t('Weight') : t('Steps')} unit={open === 'weight' ? t('kg') : t('steps')} value={value} onChange={setValue}
          hint={open === 'weight' ? t('After the toilet, before eating.') : t('Copy the number from Samsung Health or your health app.')} min={open === 'weight' ? 40 : 0} max={open === 'weight' ? 250 : 100_000} />
        <button className="btn primary big block" disabled={!valid} onClick={() => { updateDay(today, open === 'weight' ? { weight: value } : { steps: Math.round(value!) }); setOpen(null); }}>{t('Save')}</button>
      </Sheet>
    </section>
  );
}

function Line({ title, value, bar, action }: { title: string; value: string; bar?: ReactNode; action: ReactNode }) {
  return (
    <div className="item">
      <div className="grow stack-s"><div><div className="strong">{title}</div><div className="muted small num">{value}</div></div>{bar}</div>
      {action}
    </div>
  );
}

function Meals({ s, today }: { s: AppState; today: string }) {
  const menu = menuFor(s, today);
  const day = s.days[today];
  const eaten = day?.eaten ?? [];
  const sum = menu.filter((m) => eaten.includes(m.slot)).map((m) => slotNutrition(m, day)).reduce((a, b) => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein }), { kcal: 0, protein: (day?.whey ?? 0) * 24 });
  return (
    <section className="card flush" style={{ paddingTop: 14 }}>
      <div className="row between"><h2>{t('Meals')}</h2><a className="link small" href="#/food">{t('Portions and swaps')}</a></div>
      <p className="muted small num">{tx('Eaten: {0} kcal, {1} of {2} g protein', thousands(sum.kcal), sum.protein, proteinFor(s))}</p>
      <div className="divide">
        {menu.map((m) => (
          <div key={m.slot} className="item">
            <Check checked={eaten.includes(m.slot)} label={t('{0} eaten', t(slotInfo[m.slot].name))} onChange={(v) => updateDay(today, { eaten: v ? [...eaten, m.slot] : eaten.filter((x) => x !== m.slot) })} />
            <a className="grow" style={{ textDecoration: 'none' }} href="#/food">
              <div className="small muted">{t(slotInfo[m.slot].name)}{comma()}{t(slotTime(m.slot, isRamadan(today, s.settings.ramadan)))}</div>
              <div className="strong">{t(day?.custom?.[m.slot]?.label ?? m.meal.name)}</div>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

function Supplements({ s, today }: { s: AppState; today: string }) {
  const chosen = supplements.filter((x) => s.settings.supplements.includes(x.id) && x.id !== 'whey');
  if (chosen.length === 0) return null;
  const taken = s.days[today]?.supplements ?? [];
  return (
    <section className="card flush" style={{ paddingTop: 14 }}>
      <div className="row between"><h2>{t('Supplements')}</h2><a className="link small" href="#/supplements">{t('Details')}</a></div>
      <div className="divide">
        {chosen.map((x) => {
          const stop = warningsFor(x.id, s.profile?.conditions ?? [], s.profile?.medicines ?? []).some((w) => w.level === 'stop');
          return (
            <div key={x.id} className="item">
              <Check checked={taken.includes(x.id)} label={t('{0} taken', t(x.name))} onChange={(v) => updateDay(today, { supplements: v ? [...taken, x.id] : taken.filter((y) => y !== x.id) })} />
              <div className="grow"><div className="strong">{t(x.name)}</div><div className={`small ${stop ? 'danger' : 'muted'}`}>{stop ? t('Conflict with your health answers. Read the details first.') : t(x.daily)}</div></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function BeforeStart({ s, today }: { s: AppState; today: string }) {
  const days = daysBetween(today, s.settings.startDate);
  const todo: [string, string, string][] = [
    ['/kitchen', t('Send the shopping list and cook sheet'), t('Week 1 is ready to share on WhatsApp')],
    ['/progress', t('Take your first photos'), t('Front, side and back, in the same light each time')],
    ['/settings', t('Add the 08:30 reminders to your calendar'), t('One file for all 16 weeks')],
    ['/exercises', t('Watch the videos for Upper A and Lower A'), t('So Monday feels familiar')],
  ];
  return (
    <main className="screen with-bar">
      <Header title={days === 1 ? t('You start tomorrow') : t('You start in {0} days', days)} sub={longDate(s.settings.startDate)} />
      <Banners s={s} today={today} />
      <section className="card flush" style={{ paddingTop: 14 }}>
        <h2>{t('Before you start')}</h2>
        <div className="divide">
          {todo.map(([path, title, sub]) => <a key={path} className="item" href={`#${path}`}><div className="grow"><div className="strong">{title}</div><div className="small muted">{sub}</div></div><Icon name="next" /></a>)}
        </div>
      </section>
      <Tiles s={s} today={today} week={1} training={false} />
      <a className="link small" href="#/safety">{tx('{0} When to stop training and get help', <Icon name="alert" size={20} />)}</a>
      <div className="action-bar"><button className="btn primary big block" onClick={() => go('/plan/1')}>{t('See week 1')}</button></div>
    </main>
  );
}

function Finished({ s, today }: { s: AppState; today: string }) {
  const done = s.sessions.filter((x) => x.sessionId !== 'extra').length;
  const last = [...s.checkins].reverse().find((c) => c.average !== null)?.average;
  const start = s.profile?.startWeight ?? 0;
  return (
    <main className="screen">
      <Header title={t('You finished 16 weeks')} sub={t('Well done. Look at how far you came.')} />
      <Banners s={s} today={today} />
      <section className="card">
        <div className="grid2">
          <div className="stat"><b className="num">{last ? fmtKg(Math.abs(start - last)) : t('No data')}</b><span>{last && last > start ? t('gained') : t('lost')}</span></div>
          <div className="stat"><b className="num">{done}</b><span>{t('of 112 sessions')}</span></div>
        </div>
        <button className="btn" onClick={() => go('/progress')}>{t('See my progress')}</button>
      </section>
      <section className="card">
        <h2>{t('What next')}</h2>
        <ul>
          <li>{t('Add 200 to 300 kcal a day for 2 weeks, mostly from bread, rice or fruit. Then check your weight.')}</li>
          <li>{t('Keep {0} g of protein and 8,000 to 10,000 steps.', proteinFor(s))}</li>
          <li>{t('Repeat phase 4 with 3 or 4 lifting days a week to hold your strength.')}</li>
          <li>{t('Rest at a stable weight for 6 to 8 weeks before you try to lose more.')}</li>
        </ul>
      </section>
      <Tiles s={s} today={today} week={16} training={false} />
      <Meals s={s} today={today} />
    </main>
  );
}
