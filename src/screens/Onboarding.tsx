import { useState, type ReactNode } from 'react';
import type { FoodTag } from '../data/food/ingredients';
import { conditions, medicines, supplements, womenOnly, type ConditionId, type MedicineId } from '../data/supplements';
import { Choice, MultiChoice, NumberField, Switch, thousands } from '../components/ui';
import { Icon } from '../components/icons';
import { calorieTarget, maintenanceCalories, PROTEIN_TARGET, type Sex } from '../logic/calories';
import { isoDate } from '../logic/dates';
import { warningsFor } from '../logic/supplements';
import { importBackup, saveProfile, saveSettings, updateDay, useApp } from '../store/store';
import type { Profile } from '../store/types';
import { ThemeButton } from '../components/ThemeButton';
import { getLang, languages, msg, t } from '../i18n';
import { tx } from '../i18n/tx';

export const avoidOptions: [FoodTag, string][] = [
  ['fish', msg('Fish')], ['shellfish', msg('Shrimp and shellfish')], ['egg', msg('Eggs')], ['dairy', msg('Milk and dairy')], ['red-meat', msg('Beef and lamb')], ['poultry', msg('Chicken and turkey')], ['legumes', msg('Lentils and beans')], ['nuts', msg('Nuts')],
];

/** Pregnancy questions are only for women */
export const conditionOptions = (sex?: Sex) => (Object.entries(conditions) as [ConditionId, string][]).filter(([id]) => sex === 'woman' || !womenOnly.includes(id));

export function LanguageChoice() {
  useApp();
  return <Choice label={t('Language')} options={languages} value={getLang()} onChange={(lang) => saveSettings({ lang })} />;
}

/** Changes the calorie formula, the protein target and the colours */
export function SexChoice({ onChange }: { onChange?: (sex: Sex) => void }) {
  const { settings, profile } = useApp();
  return (
    <div className="stack-s">
      <h3>{t('Man or woman?')}</h3>
      <Choice label={t('Man or woman?')} options={[['man', t('Man')], ['woman', t('Woman')]]} value={settings.sex ?? (profile ? 'man' : undefined)}
        onChange={(sex) => { saveSettings({ sex }); if (profile && sex === 'man') saveProfile({ ...profile, conditions: profile.conditions.filter((c) => !womenOnly.includes(c)) }); onChange?.(sex); }} />
      <p className="small muted">{t('The body burns a different amount of calories. It also changes the colours.')}</p>
    </div>
  );
}

const seriousConditions: ConditionId[] = ['high-blood-pressure', 'heart', 'kidney', 'liver', 'diabetes', 'breastfeeding'];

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
  const bodyOk = inRange(p.age, 18, 80) && inRange(p.heightCm, 140, 220) && inRange(p.startWeight, 45, 250) && settings.sex !== undefined;
  const pregnant = (p.conditions ?? []).includes('pregnant');
  const lowest = p.heightCm ? Math.ceil(20 * (p.heightCm / 100) ** 2) : 40;
  const goalOk = p.goalWeight !== undefined && p.startWeight !== undefined && p.goalWeight < p.startWeight && p.goalWeight >= lowest;
  const stretchOk = p.stretchWeight === undefined || (goalOk && p.stretchWeight < p.goalWeight! && p.stretchWeight >= lowest);
  const needsDoctor = warning === true || (p.conditions ?? []).some((c) => seriousConditions.includes(c)) || (p.medicines ?? []).length > 0;

  const pages: { ok: boolean; button: string; missing?: string; body: ReactNode }[] = [
    {
      ok: true, button: t('Set up my plan'),
      body: (
        <>
          <div className="row between top"><LanguageChoice /><ThemeButton /></div>
          <h1 className="big-title">{t('16 weeks to a lighter, stronger you')}</h1>
          <p>{t('Gym sessions, Moroccan meals in exact grams, and one small adjustment every Sunday.')}</p>
          <div className="note good-bg"><b>{t('Your data stays on this phone.')}</b><p className="small">{t('No account and no server. Your weight, health answers and photos are never sent anywhere.')}</p></div>
          <div className="note danger-bg"><b>{t('Stop and get medical help for chest pain, fainting or unusual breathlessness.')}</b><p className="small">{t('This app is not medical advice. After a long break, a check-up before you start is a good idea.')}</p></div>
          <label className="link" style={{ cursor: 'pointer' }}>{tx('I already have a backup file{0}', <input type="file" accept="application/json,.json" className="sr" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try { await importBackup(await file.text()); } catch (x) { setError((x as Error).message); }
            }} />)}</label>
          {error && <p className="danger" role="alert">{error}</p>}
        </>
      ),
    },
    {
      ok: bodyOk, button: t('Continue'), missing: settings.sex ? t('Fill in your age, height and weight.') : t('Choose man or woman first.'),
      body: (
        <>
          <h1>{t('Your body today')}</h1>
          <SexChoice onChange={(sex) => { saveSettings({ deficit: sex === 'woman' ? 500 : 750 }); if (sex === 'man') patch({ conditions: (p.conditions ?? []).filter((c) => !womenOnly.includes(c)) }); }} />
          <NumberField label={t('Age')} unit={t('years')} value={p.age} min={18} max={80} onChange={(age) => patch({ age })} />
          <NumberField label={t('Height')} unit={t('cm')} value={p.heightCm} min={140} max={220} onChange={(heightCm) => patch({ heightCm })} />
          <NumberField label={t('Weight')} unit={t('kg')} value={p.startWeight} min={45} max={250} onChange={(startWeight) => patch({ startWeight })} hint={t('Best in the morning, after the toilet and before eating.')} />
          <NumberField label={t('Waist (optional)')} unit={t('cm')} value={waist} min={50} max={200} onChange={setWaist} hint={t('Measure at your navel, relaxed, after breathing out.')} />
        </>
      ),
    },
    {
      ok: goalOk && stretchOk && inRange(p.currentSteps, 0, 40000), button: t('Continue'),
      missing: goalOk && stretchOk ? t('Fill in your steps.') : !goalOk ? t('Choose a goal between {0} kg and your weight now.', lowest) : t('The stretch goal must be lower than the goal, and not under {0} kg.', lowest),
      body: (
        <>
          <h1>{t('Goal and steps')}</h1>
          <NumberField label={t('Goal weight')} unit={t('kg')} value={p.goalWeight} min={lowest} max={p.startWeight ? p.startWeight - 0.5 : 250} onChange={(goalWeight) => patch({ goalWeight })} />
          <NumberField label={t('Stretch goal (optional)')} unit={t('kg')} value={p.stretchWeight} min={lowest} max={p.goalWeight ? p.goalWeight - 0.5 : 250} onChange={(stretchWeight) => patch({ stretchWeight })} />
          <NumberField label={t('Steps on a normal day now')} unit={t('steps')} value={p.currentSteps} min={0} max={40000} onChange={(currentSteps) => patch({ currentSteps })} hint={t('Look in Samsung Health or your phone’s health app. If you do not know, enter 5000.')} />
          <p className="muted small">{t('The app builds your steps from this level to 10,000 a day by week 10.')}</p>
        </>
      ),
    },
    {
      ok: warning !== undefined && !pregnant && (!needsDoctor || cleared), button: t('Continue'),
      missing: pregnant ? t('This plan is not made for pregnancy') : warning === undefined ? t('Answer the first question.') : t('See your doctor first, then confirm above.'),
      body: (
        <>
          <h1>{t('Your health')}</h1>
          <p className="muted">{t('Used only to warn you about supplements and risks. It stays on this phone.')}</p>
          <div className="stack-s">
            <h3>{t('In the last 6 months, did you have chest pain, fainting, or breathlessness that was not normal for the effort?')}</h3>
            <div className="chips"><button className="chip" aria-pressed={warning === false} onClick={() => setWarning(false)}>{t('No')}</button><button className="chip" aria-pressed={warning === true} onClick={() => setWarning(true)}>{t('Yes')}</button></div>
          </div>
          <div className="stack-s"><h3>{t('Do you have any of these?')}</h3><p className="small muted">{t('Leave empty if none.')}</p>
            <MultiChoice label={t('Conditions')} options={conditionOptions(settings.sex)} value={p.conditions ?? []} onChange={(x) => patch({ conditions: x })} /></div>
          <div className="stack-s"><h3>{t('Do you take any medicine?')}</h3><p className="small muted">{t('Leave empty if none.')}</p>
            <MultiChoice label={t('Medicines')} options={Object.entries(medicines) as [MedicineId, string][]} value={p.medicines ?? []} onChange={(x) => patch({ medicines: x })} /></div>
          {p.medicines?.includes('other') && <label className="field"><span>{t('Name of the medicine')}</span><input className="input" value={p.otherMedicine} onChange={(e) => patch({ otherMedicine: e.target.value })} /></label>}
          {needsDoctor && (
            <div className="note warn">
              <b>{t('See your doctor before you start.')}</b>
              <p className="small">{warning ? t('These symptoms must be checked before any training.') : t('With your answers, training, a lower-calorie diet or more protein may need medical advice.')}{p.conditions?.includes('kidney') && ` ${t('Ask especially about {0} g of protein a day.', PROTEIN_TARGET[settings.sex ?? 'man'])}`}{(p.conditions?.includes('diabetes') || p.medicines?.includes('diabetes-medicine')) && ` ${t('Ask especially about low blood sugar during training and fasting.')}`}</p>
              <Switch label={t('My doctor agrees that I can train')} checked={cleared} onChange={setCleared} />
            </div>
          )}
        </>
      ),
    },
    {
      ok: true, button: t('See my plan'),
      body: (
        <>
          <h1>{t('Food at home')}</h1>
          <div className="stack-s"><h3>{t('Foods you do not eat')}</h3><p className="small muted">{t('The app replaces these meals. Leave empty if you eat everything.')}</p>
            <MultiChoice label={t('Foods to avoid')} options={avoidOptions} value={p.avoid ?? []} onChange={(avoid) => patch({ avoid })} /></div>
          <div className="card">
            <Switch label={t('Afternoon snack')} hint={t('Same calories a day either way')} checked={settings.includeSnack} onChange={(includeSnack) => saveSettings({ includeSnack })} />
            <Switch label={t('Ramadan mode')} hint={t('About 8 February to 9 March. You can change it later.')} checked={settings.ramadan.on} onChange={(on) => saveSettings({ ramadan: { ...settings.ramadan, on } })} />
          </div>
          <div className="stack-s"><h3>{t('Optional supplements')}</h3><p className="small muted">{t('None is needed. Details and warnings are on the Supplements page.')}</p>
            <MultiChoice label={t('Supplements')} options={(['creatine', 'caffeine'] as const).map((id): [typeof id, string] => [id, supplements.find((s) => s.id === id)!.name])}
              value={settings.supplements.filter((x): x is 'creatine' | 'caffeine' => x === 'creatine' || x === 'caffeine')} onChange={(x) => saveSettings({ supplements: x })} />
            {settings.supplements.flatMap((id) => warningsFor(id, p.conditions ?? [], p.medicines ?? [], p.otherMedicine)).map((w) => <div key={w.supplement + w.when} className="note warn small">{t(w.text, PROTEIN_TARGET[settings.sex ?? 'man'])}</div>)}
          </div>
        </>
      ),
    },
    {
      ok: true, button: t('Start using the app'),
      body: bodyOk && goalOk ? <Summary p={p as Profile} factor={settings.activityFactor} deficit={settings.deficit} sex={settings.sex ?? 'man'} /> : null,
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
          <button className="icon-btn" aria-label={t('Back')} onClick={() => { setPage(page - 1); window.scrollTo(0, 0); }}><Icon name="back" /></button>
          <div className="progress-dots grow" role="img" aria-label={t('Step {0} of {1}', page, pages.length - 1)}>{pages.slice(1).map((_, i) => <i key={i} className={i + 1 < page ? 'done' : i + 1 === page ? 'now' : ''} />)}</div>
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

function Summary({ p, factor, deficit, sex }: { p: Profile; factor: number; deficit: number; sex: Sex }) {
  const body = { sex, weightKg: p.startWeight, heightCm: p.heightCm, age: p.age };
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
      <h1>{t('Your numbers')}</h1>
      <div className="card">
        <div className="stat"><b className="num">{tx('{0} kcal', thousands(target))}</b><span>{tx('a day to start. You burn about {0}.', thousands(Math.round(maintain / 10) * 10))}</span></div>
        <div className="stat"><b className="num">{tx('{0} g', PROTEIN_TARGET[sex])}</b><span>{t('of protein a day')}</span></div>
        <div className="stat"><b className="num">{tx('{0} to {1} kg', Math.round(w - 1), Math.round(w + 1))}</b><span>{t('estimated weight after 16 weeks, if you follow the plan')}</span></div>
      </div>
      <p>{tx('{0} These are estimates. Every Sunday the app compares them with your real weight and adjusts.', w <= p.goalWeight ? t('Your goal is realistic.') : t('Your goal is ambitious. Getting close to it is already a very good result.'))}</p>
      <div className="note"><b>{t('One habit makes this work')}</b><p className="small">{t('Weigh yourself every morning. The app uses the 7-day average, so one high or low day does not matter.')}</p></div>
    </>
  );
}
