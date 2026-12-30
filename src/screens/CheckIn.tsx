import { useState } from 'react';
import { Choice, fmtKg, go, Header, NumberField, thousands, toast, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { MIN_WEIGH_INS, proposeAdjustment, type Proposal } from '../logic/adjust';
import { addDays, daysBetween } from '../logic/dates';
import { isRamadan, weekInfo, weekStart } from '../logic/program';
import { kcalTarget, painLoggedInWeek, stepBonus, stepsFor, weekAverage, weekRecords } from '../store/select';
import { getState, saveCheckIn, updateDay, useApp } from '../store/store';
import type { CheckIn as CheckInType } from '../store/types';

const scale: [number, string][] = [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']];
const words = ['', 'Bad', 'Poor', 'OK', 'Good', 'Very good'];

export function CheckIn({ week }: { week: number }) {
  const s = useApp();
  const today = useToday();
  const start = weekStart(week, s.settings.startDate);
  const sunday = addDays(start, 6);
  const saved = s.checkins.find((c) => c.week === week);
  const [weight, setWeight] = useState(s.days[sunday]?.weight);
  const [waist, setWaist] = useState(s.days[sunday]?.waist);
  const [sleep, setSleep] = useState<number | undefined>(saved?.sleep);
  const [energy, setEnergy] = useState<number | undefined>(saved?.energy);
  const [pain, setPain] = useState<boolean>(saved?.pain ?? (s.pain.length > 0 || painLoggedInWeek(s, week)));
  const [result, setResult] = useState<{ proposal: Proposal; average: number | null } | null>(null);

  const dates = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const weighIns = dates.filter((d) => (d === sunday ? weight : s.days[d]?.weight)).length;
  const done = s.sessions.filter((x) => x.week === week && x.sessionId !== 'extra').length;

  if (saved && !result) return <Saved c={saved} />;
  if (daysBetween(sunday, today) < 0) return <main className="screen"><Header back title={`Week ${week} check-in`} sub="It opens on Sunday." /></main>;

  const evaluate = () => {
    updateDay(sunday, { ...(weight ? { weight } : {}), ...(waist ? { waist } : {}) });
    const now = getState();
    const records = weekRecords(now, week).map((r) => (r.week === week ? { ...r, sleep, energy, pain } : r));
    const nextDates = Array.from({ length: 7 }, (_, i) => addDays(sunday, i + 1));
    const proposal = week === 16
      ? { kind: 'none' as const, kcalChange: 0, stepsChange: 0, extraSessions: 0 as const, title: 'You finished the program', reason: 'This was the last check-in. Take your final photos today.', rate: null }
      : proposeAdjustment({
        weeks: records, currentKcal: kcalTarget(now, week), currentStepBonus: stepBonus(now, week + 1),
        nextWeekLighter: weekInfo(week + 1).lighter, nextWeekRamadan: nextDates.some((d) => isRamadan(d, now.settings.ramadan)),
      });
    setResult({ proposal, average: weekAverage(now, week) });
    window.scrollTo(0, 0);
  };

  const save = (accept: boolean) => {
    if (!result || !sleep || !energy) return;
    const { proposal, average } = result;
    saveCheckIn({
      week, date: today, average, sleep, energy, pain, proposed: proposal.kind, applied: accept ? proposal.kind : 'none',
      kcalChange: accept ? proposal.kcalChange : 0, stepsChange: accept ? proposal.stepsChange : 0,
    });
    setResult(null);
    toast('Check-in saved');
    window.scrollTo(0, 0);
  };

  if (result) {
    const { proposal, average } = result;
    const before = weekAverage(s, week - 1);
    return (
      <main className="screen">
        <Header title={proposal.title} sub={proposal.reason} />
        <section className="card">
          <div className="grid2">
            <div className="stat"><b className="num">{average ? fmtKg(average) : 'Not enough'}</b><span>{average ? '7-day average' : `weigh-ins: ${weighIns} of ${MIN_WEIGH_INS} needed`}</span></div>
            <div className="stat"><b className="num">{average && before ? `${average <= before ? '-' : '+'}${Math.abs(average - before).toFixed(1)} kg` : 'No data'}</b><span>since last week</span></div>
          </div>
        </section>
        {proposal.kind === 'extra-sessions' && <div className="note small">Each one is 35 minutes of easy cardio, finished before 13:00, for the next 2 weeks. They disappear if you log pain. Never use them to pay for a meal.</div>}
        {proposal.kind === 'none'
          ? <button className="btn primary big block" onClick={() => save(true)}>Save check-in</button>
          : <div className="stack"><button className="btn primary big block" onClick={() => save(true)}>Accept this change</button><button className="btn block" onClick={() => save(false)}>Keep my current plan</button></div>}
      </main>
    );
  }

  return (
    <main className="screen">
      <Header back title={`Week ${week} check-in`} sub={`${done} of 7 sessions done, ${weighIns} of 7 weigh-ins.`} />
      <NumberField label="Weight on Sunday morning" unit="kg" value={weight} onChange={setWeight} min={40} max={250} />
      <NumberField label="Waist" unit="cm" value={waist} onChange={setWaist} min={50} max={200} hint="At your navel, relaxed." />
      <div className="stack-s"><h3>Sleep this week {sleep && <span className="muted">{words[sleep].toLowerCase()}</span>}</h3><p className="small muted">1 is bad, 5 is very good.</p><Choice label="Sleep, 1 to 5" options={scale} value={sleep} onChange={setSleep} /></div>
      <div className="stack-s"><h3>Energy this week {energy && <span className="muted">{words[energy].toLowerCase()}</span>}</h3><Choice label="Energy, 1 to 5" options={scale} value={energy} onChange={setEnergy} /></div>
      <div className="stack-s"><h3>Any joint pain?</h3><Choice label="Joint pain" options={[[0, 'No'], [1, 'Yes']]} value={pain ? 1 : 0} onChange={(v) => setPain(v === 1)} /></div>
      <button className="btn primary big block" disabled={!sleep || !energy || (weight !== undefined && (weight < 40 || weight > 250))} onClick={evaluate}>See next week</button>
    </main>
  );
}

const applied: Record<CheckInType['applied'], string> = {
  none: 'No change', steps: '1,500 more steps a day', 'extra-sessions': 'Up to 2 extra easy cardio sessions a week', cut: 'Smaller calorie target', add: 'Bigger calorie target',
};

function Saved({ c }: { c: CheckInType }) {
  const s = useApp();
  const next = c.week + 1;
  return (
    <main className="screen">
      <Header back="/" title={`Week ${c.week} is done`} sub={applied[c.applied]} />
      <section className="card">
        <div className="grid3">
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{c.average ? c.average.toFixed(1) : '–'}</b><span>kg average</span></div>
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{c.sleep}/5</b><span>sleep</span></div>
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{c.energy}/5</b><span>energy</span></div>
        </div>
      </section>
      {next <= 16 && (
        <section className="card">
          <h2>Week {next}: {weekInfo(next).title}</h2>
          <p className="muted">{weekInfo(next).note}</p>
          <div className="grid2">
            <div className="stat"><b className="num">{thousands(kcalTarget(s, next))}</b><span>kcal a day</span></div>
            <div className="stat"><b className="num">{thousands(stepsFor(s, next))}</b><span>steps a day</span></div>
          </div>
        </section>
      )}
      <section className="card flush"><div className="divide">
        {next <= 16 && <a className="item" href="#/kitchen"><span className="grow strong">Send next week’s shopping list</span><Icon name="next" /></a>}
        <a className="item" href="#/progress"><span className="grow strong">Take progress photos</span><Icon name="next" /></a>
        <a className="item" href="#/settings"><span className="grow strong">Export a backup</span><Icon name="next" /></a>
      </div></section>
      <button className="btn big block primary" onClick={() => go('/')}>Done</button>
    </main>
  );
}
