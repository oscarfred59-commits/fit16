import { useState, type ReactNode } from 'react';
import type { FoodTag } from '../data/food/ingredients';
import { conditions, medicines, supplements, type ConditionId, type MedicineId } from '../data/supplements';
import { MultiChoice, NumberField, Switch, thousands } from '../components/ui';
import { Icon } from '../components/icons';
import { calorieTarget, maintenanceCalories, PROTEIN_TARGET } from '../logic/calories';
import { isoDate } from '../logic/dates';
import { warningsFor } from '../logic/supplements';
import { importBackup, saveProfile, saveSettings, updateDay, useApp } from '../store/store';
import type { Profile } from '../store/types';

export const avoidOptions: [FoodTag, string][] = [
  ['fish', 'Fish'], ['shellfish', 'Shrimp and shellfish'], ['egg', 'Eggs'], ['dairy', 'Milk and dairy'], ['red-meat', 'Beef and lamb'], ['poultry', 'Chicken and turkey'], ['legumes', 'Lentils and beans'], ['nuts', 'Nuts'],
];

const seriousConditions: ConditionId[] = ['high-blood-pressure', 'heart', 'kidney', 'liver', 'diabetes'];

export function Onboarding() {
  const { settings } = useApp();
  const [page, setPage] = useState(0);
  const [p, setP] = useState<Partial<Profile>>({ conditions: [], medicines: [], avoid: [], otherMedicine: '' });
  const [waist, setWaist] = useState<number>();
  const [warning, setWarning] = useState<boolean>();
  const [cleared, setCleared] = useState(false);
  const [error, setError] = useState('');
  const patch = (x: Partial<Profile>) => setP((old) => ({ ...old, ...x }));

  const inRange = (v: number | undefined, lo: number, hi: number) => v !== undefined && v >= lo && v <= hi;
  const bodyOk = inRange(p.age, 18, 80) && inRange(p.heightCm, 140, 220) && inRange(p.startWeight, 50, 250);
  const lowest = p.heightCm ? Math.ceil(20 * (p.heightCm / 100) ** 2) : 40;
  const goalOk = p.goalWeight !== undefined && p.startWeight !== undefined && p.goalWeight < p.startWeight && p.goalWeight >= lowest;
  const stretchOk = p.stretchWeight === undefined || (goalOk && p.stretchWeight < p.goalWeight! && p.stretchWeight >= lowest);
  const needsDoctor = warning === true || (p.conditions ?? []).some((c) => seriousConditions.includes(c)) || (p.medicines ?? []).length > 0;

  const pages: { ok: boolean; button: string; missing?: string; body: ReactNode }[] = [
    {
      ok: true, button: 'Set up my plan',
      body: (
        <>
          <h1 style={{ fontSize: 38 }}>16 weeks to a lighter, stronger you</h1>
          <p>Gym sessions, Moroccan meals in exact grams, and one small adjustment every Sunday.</p>
          <div className="note good-bg"><b>Your data stays on this phone.</b><p className="small">No account and no server. Your weight, health answers and photos are never sent anywhere.</p></div>
          <div className="note danger-bg"><b>Stop and get medical help for chest pain, fainting or unusual breathlessness.</b><p className="small">This app is not medical advice. After a long break, a check-up before you start is a good idea.</p></div>
          <label className="link" style={{ cursor: 'pointer' }}>
            I already have a backup file
            <input type="file" accept="application/json,.json" className="sr" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try { await importBackup(await file.text()); } catch (x) { setError((x as Error).message); }
            }} />
          </label>
          {error && <p className="danger" role="alert">{error}</p>}
        </>
      ),
    },
    {
      ok: bodyOk, button: 'Continue', missing: 'Fill in your age, height and weight.',
      body: (
        <>
          <h1>Your body today</h1>
          <NumberField label="Age" unit="years" value={p.age} min={18} max={80} onChange={(age) => patch({ age })} />
          <NumberField label="Height" unit="cm" value={p.heightCm} min={140} max={220} onChange={(heightCm) => patch({ heightCm })} />
          <NumberField label="Weight" unit="kg" value={p.startWeight} min={50} max={250} onChange={(startWeight) => patch({ startWeight })} hint="Best in the morning, after the toilet and before eating." />
          <NumberField label="Waist (optional)" unit="cm" value={waist} min={50} max={200} onChange={setWaist} hint="Measure at your navel, relaxed, after breathing out." />
        </>
      ),
    },
    {
      ok: goalOk && stretchOk && inRange(p.currentSteps, 0, 40000), button: 'Continue',
      missing: goalOk && stretchOk ? 'Fill in your steps.' : `Choose a goal between ${lowest} kg and your weight now.${stretchOk ? '' : ' The stretch goal must be lower than the goal.'}`,
      body: (
        <>
          <h1>Goal and steps</h1>
          <NumberField label="Goal weight" unit="kg" value={p.goalWeight} min={lowest} max={p.startWeight ? p.startWeight - 0.5 : 250} onChange={(goalWeight) => patch({ goalWeight })} />
          <NumberField label="Stretch goal (optional)" unit="kg" value={p.stretchWeight} min={lowest} max={p.goalWeight ? p.goalWeight - 0.5 : 250} onChange={(stretchWeight) => patch({ stretchWeight })} />
          <NumberField label="Steps on a normal day now" unit="steps" value={p.currentSteps} min={0} max={40000} onChange={(currentSteps) => patch({ currentSteps })} hint="Look in Samsung Health or your phone’s health app. If you do not know, enter 5000." />
          <p className="muted small">The app builds your steps from this level to 10,000 a day by week 10.</p>
        </>
      ),
    },
    {
      ok: warning !== undefined && (!needsDoctor || cleared), button: 'Continue',
      missing: warning === undefined ? 'Answer the first question.' : 'See your doctor first, then confirm above.',
      body: (
        <>
          <h1>Your health</h1>
          <p className="muted">Used only to warn you about supplements and risks. It stays on this phone.</p>
          <div className="stack-s">
            <h3>In the last 6 months, did you have chest pain, fainting, or breathlessness that was not normal for the effort?</h3>
            <div className="chips"><button className="chip" aria-pressed={warning === false} onClick={() => setWarning(false)}>No</button><button className="chip" aria-pressed={warning === true} onClick={() => setWarning(true)}>Yes</button></div>
          </div>
          <div className="stack-s"><h3>Do you have any of these?</h3><p className="small muted">Leave empty if none.</p>
            <MultiChoice label="Conditions" options={Object.entries(conditions) as [ConditionId, string][]} value={p.conditions ?? []} onChange={(x) => patch({ conditions: x })} /></div>
          <div className="stack-s"><h3>Do you take any medicine?</h3><p className="small muted">Leave empty if none.</p>
            <MultiChoice label="Medicines" options={Object.entries(medicines) as [MedicineId, string][]} value={p.medicines ?? []} onChange={(x) => patch({ medicines: x })} /></div>
          {p.medicines?.includes('other') && <label className="field"><span>Name of the medicine</span><input className="input" value={p.otherMedicine} onChange={(e) => patch({ otherMedicine: e.target.value })} /></label>}
          {needsDoctor && (
            <div className="note warn">
              <b>See your doctor before you start.</b>
              <p className="small">{warning ? 'These symptoms must be checked before any training.' : 'With your answers, training, a lower-calorie diet or more protein may need medical advice.'}{p.conditions?.includes('kidney') && ' Ask especially about 160 g of protein a day.'}{(p.conditions?.includes('diabetes') || p.medicines?.includes('diabetes-medicine')) && ' Ask especially about low blood sugar during training and fasting.'}</p>
              <Switch label="My doctor agrees that I can train" checked={cleared} onChange={setCleared} />
            </div>
          )}
        </>
      ),
    },
    {
      ok: true, button: 'See my plan',
      body: (
        <>
          <h1>Food at home</h1>
          <div className="stack-s"><h3>Foods you do not eat</h3><p className="small muted">The app replaces these meals. Leave empty if you eat everything.</p>
            <MultiChoice label="Foods to avoid" options={avoidOptions} value={p.avoid ?? []} onChange={(avoid) => patch({ avoid })} /></div>
          <div className="card">
            <Switch label="Afternoon snack" hint="Same calories a day either way" checked={settings.includeSnack} onChange={(includeSnack) => saveSettings({ includeSnack })} />
            <Switch label="Ramadan mode" hint="About 8 February to 9 March. You can change it later." checked={settings.ramadan.on} onChange={(on) => saveSettings({ ramadan: { ...settings.ramadan, on } })} />
          </div>
          <div className="stack-s"><h3>Optional supplements</h3><p className="small muted">None is needed. Details and warnings are on the Supplements page.</p>
            <MultiChoice label="Supplements" options={(['creatine', 'caffeine'] as const).map((id): [typeof id, string] => [id, supplements.find((s) => s.id === id)!.name])}
              value={settings.supplements.filter((x): x is 'creatine' | 'caffeine' => x === 'creatine' || x === 'caffeine')} onChange={(x) => saveSettings({ supplements: x })} />
            {settings.supplements.flatMap((id) => warningsFor(id, p.conditions ?? [], p.medicines ?? [], p.otherMedicine)).map((w) => <div key={w.supplement + w.when} className="note warn small">{w.text}</div>)}
          </div>
        </>
      ),
    },
    {
      ok: true, button: 'Start using the app',
      body: bodyOk && goalOk ? <Summary p={p as Profile} factor={settings.activityFactor} deficit={settings.deficit} /> : null,
    },
  ];

  const current = pages[page];
  const finish = () => {
    const today = isoDate(new Date());
    saveProfile({ ...(p as Profile), createdOn: today });
    updateDay(today, { weight: p.startWeight, ...(waist ? { waist } : {}) });
    void navigator.storage?.persist?.();
    window.location.hash = '/';
  };
  return (
    <main className="screen full" style={{ paddingBottom: 130 }}>
      {page > 0 && (
        <div className="row">
          <button className="icon-btn" aria-label="Back" onClick={() => { setPage(page - 1); window.scrollTo(0, 0); }}><Icon name="back" /></button>
          <div className="progress-dots grow" role="img" aria-label={`Step ${page} of ${pages.length - 1}`}>{pages.slice(1).map((_, i) => <i key={i} className={i + 1 < page ? 'done' : i + 1 === page ? 'now' : ''} />)}</div>
        </div>
      )}
      {current.body}
      <div className="action-bar low">
        <div className="stack-s">
        {!current.ok && current.missing && <p className="small muted" style={{ textAlign: 'center' }}>{current.missing}</p>}
        <button className="btn primary big block" disabled={!current.ok} onClick={() => { if (page === pages.length - 1) finish(); else { setPage(page + 1); window.scrollTo(0, 0); } }}>{current.button}</button>
        </div>
      </div>
    </main>
  );
}

function Summary({ p, factor, deficit }: { p: Profile; factor: number; deficit: number }) {
  const body = { weightKg: p.startWeight, heightCm: p.heightCm, age: p.age };
  const maintain = maintenanceCalories(body, factor);
  const target = calorieTarget({ ...body, activityFactor: factor, deficit });
  // Same formula as the plan, day by day, because the deficit shrinks as you get lighter
  let w = p.startWeight;
  for (let d = 0; d < 112; d += 1) {
    const b = { ...body, weightKg: w };
    w -= (maintenanceCalories(b, factor) - calorieTarget({ ...b, activityFactor: factor, deficit })) / 7700;
  }
  return (
    <>
      <h1>Your numbers</h1>
      <div className="card">
        <div className="stat"><b className="num">{thousands(target)} kcal</b><span>a day to start. You burn about {thousands(Math.round(maintain / 10) * 10)}.</span></div>
        <div className="stat"><b className="num">{PROTEIN_TARGET} g</b><span>of protein a day</span></div>
        <div className="stat"><b className="num">{Math.round(w - 1)} to {Math.round(w + 1)} kg</b><span>estimated weight after 16 weeks, if you follow the plan</span></div>
      </div>
      <p>{w <= p.goalWeight ? 'Your goal is realistic.' : 'Your goal is ambitious. Getting close to it is already a very good result.'} These are estimates. Every Sunday the app compares them with your real weight and adjusts.</p>
      <div className="note"><b>One habit makes this work</b><p className="small">Weigh yourself every morning. The app uses the 7-day average, so one high or low day does not matter.</p></div>
    </>
  );
}
