import { useState } from 'react';
import { buyingGuide, notRecommended, supplements } from '../data/supplements';
import { medicines, type MedicineId } from '../data/supplements';
import { avoidOptions, conditionOptions, LanguageChoice, SexChoice } from './Onboarding';
import { KCAL_FLOOR } from '../logic/calories';
import { Choice, downloadFile, Header, MultiChoice, NumberField, Sheet, Switch, thousands, toast, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { buildCalendar } from '../logic/ics';
import { shortDate, weekday, addDays } from '../logic/dates';
import { warningsFor } from '../logic/supplements';
import { weekNumber } from '../logic/program';
import { clampWeek, kcalTarget, maintenance, proteinFor } from '../store/select';
import { eraseEverything, exportBackup, importBackup, saveProfile, saveSettings, useApp } from '../store/store';
import type { Settings as SettingsType } from '../store/types';
import { msg, t } from '../i18n';
import { tx } from '../i18n/tx';

export function More() {
  const items: [string, string, string][] = [
    ['/kitchen', t('Shopping and cook sheet'), t('Share on WhatsApp')],
    ['/supplements', t('Supplements'), t('Doses, warnings and what to buy')],
    ['/exercises', t('Exercises'), t('Videos and form cues')],
    ['/portions', t('Portion rules'), t('Restaurants and family meals')],
    ['/safety', t('Safety'), t('When to stop and get help')],
    ['/settings', t('Settings'), t('Reminders, backup, Ramadan, your details')],
  ];
  return (
    <main className="screen">
      <Header title={t('More')} />
      <section className="card flush"><div className="divide">{items.map(([path, title, sub]) => <a key={path} className="item" href={`#${path}`}><div className="grow"><div className="strong">{title}</div><div className="small muted">{sub}</div></div><Icon name="next" /></a>)}</div></section>
    </main>
  );
}

export function Safety() {
  return (
    <main className="screen">
      <Header back title={t('Safety')} />
      <section className="note danger-bg">
        <h2>{t('Stop and get medical help now')}</h2>
        <ul><li>{t('Chest pain, pressure or tightness, also in the arm, jaw or back')}</li><li>{t('Fainting, or feeling that you will faint')}</li><li>{t('Unusual breathlessness that does not settle with rest')}</li><li>{t('A racing or irregular heartbeat at rest')}</li><li>{t('Sudden weakness, trouble speaking, or a very strong headache')}</li></ul>
        <div className="grid2"><a className="btn" href="tel:141">{t('Call 141 (SAMU)')}</a><a className="btn" href="tel:150">{t('Call 150 (ambulance)')}</a></div>
        <p className="small">{t('Numbers for Morocco. From a landline the ambulance is 15. Save the number of your nearest clinic too.')}</p>
      </section>
      <section className="card"><h2>{t('Stop the exercise')}</h2><ul><li>{t('Sharp or sudden pain in a joint: press “It hurts” and the app swaps the exercise.')}</li><li>{t('Dizziness: sit down, drink, and end the session if it does not pass in 5 minutes.')}</li><li>{t('Your form breaks down: end the set, even if reps are left.')}</li></ul></section>
      <section className="card"><h2>{t('See a doctor soon')}</h2><ul><li>{t('Joint pain that lasts 2 weeks, or swelling')}</li><li>{t('Loss of more than 1.2 kg a week that continues after you eat more')}</li><li>{t('Constant tiredness, bad sleep, or feeling cold all day')}</li><li>{t('Before fasting, if you take medicine or have a chronic illness')}</li></ul></section>
      <section className="card"><h2>{t('Rules this app keeps')}</h2><ul><li>{t('Never below {0} kcal a day', thousands(KCAL_FLOOR[useApp().settings.sex ?? 'man']))}</li><li>{t('No running or jumping in weeks 1 to 4')}</li><li>{t('No extra cardio in lighter weeks, with pain, in Ramadan, or to pay for a meal')}</li><li>{t('Safety pins or a spotter for the barbell bench press and squat')}</li></ul></section>
      <p className="small muted">{t('This app gives general training and nutrition information. It does not replace a doctor.')}</p>
    </main>
  );
}

const levelText = { stop: msg('Do not take it'), doctor: msg('Ask your doctor first'), care: msg('Be careful') };

export function Supplements() {
  const s = useApp();
  const p = s.profile!;
  const mine = s.settings.supplements;
  const protein = proteinFor(s);
  const [confirm, setConfirm] = useState<(typeof supplements)[number] | null>(null);
  const toggle = (id: (typeof mine)[number], on: boolean) => saveSettings({ supplements: on ? [...mine, id] : mine.filter((x) => x !== id) });
  return (
    <main className="screen">
      <Header back="/more" title={t('Supplements')} sub={t('None of these is needed for results. Food, training and sleep do the work.')} />
      {supplements.map((x) => {
        const warnings = warningsFor(x.id, p.conditions, p.medicines, p.otherMedicine);
        const on = mine.includes(x.id);
        return (
          <section key={x.id} className="card">
            <div className="stack-s"><div className="row between"><h2>{t(x.name)}</h2><span className="tag">{x.status === 'needed' ? t('Needed') : t('Optional')}</span></div><p className="small muted">{t(x.statusNote, protein)}</p></div>
            {warnings.map((w) => <div key={w.when} className={`note small ${w.level === 'stop' ? 'danger-bg' : 'warn'}`}><b>{t(levelText[w.level])}</b><span>{t(w.text, protein)}</span></div>)}
            <Switch label={t('I take this')} hint={x.id === 'whey' ? t('The Food page tells you on which days') : t('Shows it on Today')} checked={on} onChange={(v) => {
              if (v && (warnings.some((w) => w.level !== 'care') || x.id === 'vitamin-d')) setConfirm(x); else toggle(x.id, v);
            }} />
            <details><summary>{t('What it does, dose and timing')}</summary>
              <div className="stack">
                <div><h3>{t('What it does')}</h3><p>{t(x.does)}</p></div>
                <div><h3>{t('Dose')}</h3><p>{t(x.dose, protein)}</p></div>
                <div><h3>{t('When')}</h3><p>{t(x.timing)}</p></div>
                <div><h3>{t('Who should avoid it')}</h3><p>{t(x.avoid)}</p></div>
                {x.note && <div className="note small">{t(x.note, protein)}</div>}
                <div><h3>{t('Buy for one month')}</h3><p>{t(x.monthly)}</p></div>
              </div>
            </details>
          </section>
        );
      })}
      <section className="card"><h2>{t('How to choose a tested product')}</h2><ul>{buyingGuide.map((x) => <li key={x}>{t(x)}</li>)}</ul></section>
      <section className="card"><h2>{t('Do not buy')}</h2><ul>{notRecommended.map((x) => <li key={x}>{t(x, protein)}</li>)}</ul></section>
      <Sheet open={confirm !== null} onClose={() => setConfirm(null)} title={confirm ? t(confirm.name) : ''}>
        <p>{confirm?.id === 'vitamin-d' ? t('Take vitamin D only if a blood test showed that you are low. Did your doctor confirm it?') : t('Your health answers show a possible risk. Did your doctor agree that you can take it?')}</p>
        <button className="btn block" onClick={() => setConfirm(null)}>{t('No, not yet')}</button>
        <button className="btn block primary" onClick={() => { if (confirm) toggle(confirm.id, true); setConfirm(null); }}>{t('Yes, my doctor agrees')}</button>
      </Sheet>
    </main>
  );
}

export function Settings() {
  const s = useApp();
  const today = useToday();
  const p = s.profile!;
  const r = s.settings.ramadan;
  const [erase, setErase] = useState(false);
  const [restore, setRestore] = useState<File | null>(null);
  const week = clampWeek(weekNumber(today, s.settings.startDate));
  const setR = (x: Partial<SettingsType['ramadan']>) => saveSettings({ ramadan: { ...r, ...x } });

  const backup = async () => {
    try {
      const text = JSON.stringify(await exportBackup());
      const name = `fit16-backup-${today}.json`;
      const file = new File([text], name, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: name }); } catch (e) { if ((e as DOMException).name === 'AbortError') return; downloadFile(name, text, 'application/json'); }
      } else downloadFile(name, text, 'application/json');
      saveSettings({ lastBackup: today });
      toast(t('Backup exported. Keep the file private.'));
    } catch { toast(t('The backup could not be made. Try again.')); }
  };
  const number = (key: 'age' | 'heightCm' | 'startWeight' | 'goalWeight' | 'currentSteps', min: number, max: number) => (v: number | undefined) => { if (v !== undefined && v >= min && v <= max) saveProfile({ ...p, [key]: v }); };

  return (
    <main className="screen">
      <Header back="/more" title={t('Settings')} />
      <section className="card">
        <h2>{t('Language, colours and sound')}</h2>
        <LanguageChoice />
        <Choice label={t('Theme')} value={s.settings.theme} onChange={(theme) => saveSettings({ theme })} options={[['light', t('Light')], ['dark', t('Dark')], ['system', t('Same as phone')]]} />
        <Switch label={t('Timer sound')} hint={t('It also vibrates')} checked={s.settings.sound} onChange={(sound) => saveSettings({ sound })} />
      </section>
      <section className="card">
        <h2>{t('Reminders')}</h2>
        <p>{t('Download a calendar file with every session and a reminder at 08:30. Then open it with Samsung Calendar or Google Calendar.')}</p>
        <button className="btn primary" onClick={() => { downloadFile('fit16-calendar.ics', buildCalendar({ start: s.settings.startDate, ramadan: r, from: today }), 'text/calendar'); toast(t('Downloaded. Open the file to add it to your calendar.')); }}>{t('Download calendar file')}</button>
        <p className="small muted">{t('Changed Ramadan mode? Delete the old Fit16 events first, then add a new file.')}</p>
      </section>

      <section className="card">
        <h2>{t('Backup')}</h2>
        <p>{t('Your data is only on this phone. If you clear Chrome’s data or lose the phone, only a backup brings it back.')}</p>
        <p className="small muted">{tx('Last backup: {0}. It includes your photos and health answers, so keep it private.', s.settings.lastBackup ? shortDate(s.settings.lastBackup) : t('never'))}</p>
        <div className="grid2">
          <button className="btn primary" onClick={backup}>{t('Export')}</button>
          <label className="btn" style={{ cursor: 'pointer' }}>{tx('Import{0}', <input className="sr" type="file" accept="application/json,.json" onChange={(e) => { setRestore(e.target.files?.[0] ?? null); e.target.value = ''; }} />)}</label>
        </div>
      </section>

      <section className="card">
        <Switch label={t('Ramadan mode')} hint={t('Iftar and suhoor menus, less training volume')} checked={r.on} onChange={(on) => setR({ on })} />
        {r.on && (
          <>
            <div className="grid2">
              <label className="field"><span>{t('First day')}</span><input className="input" type="date" value={r.start} onChange={(e) => e.target.value && setR({ start: e.target.value })} /></label>
              <label className="field"><span>{t('Last day')}</span><input className="input" type="date" value={r.end} min={r.start} onChange={(e) => e.target.value && setR({ end: e.target.value })} /></label>
            </div>
            <label className="field"><span>{t('Iftar time where you live')}</span><input className="input" type="time" value={r.iftar} onChange={(e) => e.target.value && setR({ iftar: e.target.value })} /></label>
            <div className="stack-s"><h3>{t('Training')}</h3><Choice label={t('Training in Ramadan')} value={r.when} onChange={(when) => setR({ when })} options={[['before', t('Light, before iftar')], ['after', t('Lifting, after iftar')]]} /></div>
            <p className="small muted">{t('The dates depend on the moon, so check them at the start and the end. Morocco usually changes its clocks for Ramadan, so check the iftar time too. Ask your doctor before fasting if you have an illness or take medicine.')}</p>
          </>
        )}
      </section>

      <section className="card">
        <h2>{t('Food and calories')}</h2>
        <p className="num">{tx('Target now: {0}. You burn about {1}.', <b>{tx('{0} kcal', thousands(kcalTarget(s, week)))}</b>, thousands(Math.round(maintenance(s, p, week) / 10) * 10))}</p>
        <div className="stack-s"><h3>{t('Deficit')}</h3><Choice label={t('Deficit')} value={s.settings.deficit} onChange={(deficit) => saveSettings({ deficit })} options={[[500, t('500 kcal')], [600, t('600 kcal')], [750, t('750 kcal')]]} /></div>
        <div className="stack-s"><h3>{t('Activity outside the gym')}</h3><Choice label={t('Activity')} value={s.settings.activityFactor} onChange={(activityFactor) => saveSettings({ activityFactor })} options={[[1.45, t('Mostly sitting')], [1.5, t('Normal')], [1.55, t('On my feet')]]} /></div>
        <Switch label={t('Afternoon snack')} checked={s.settings.includeSnack} onChange={(includeSnack) => saveSettings({ includeSnack })} />
        <div className="stack-s"><h3>{t('Foods I do not eat')}</h3><MultiChoice label={t('Foods to avoid')} options={avoidOptions} value={p.avoid} onChange={(avoid) => saveProfile({ ...p, avoid })} /></div>
      </section>


      <section className="card">
        <details><summary>{t('My details')}</summary>
            <div style={{ marginBottom: 14 }}><SexChoice /></div>
          <div className="stack">
            <NumberField label={t('Age')} unit={t('years')} value={p.age} min={18} max={80} onChange={number('age', 18, 80)} />
            <NumberField label={t('Height')} unit={t('cm')} value={p.heightCm} min={140} max={220} onChange={number('heightCm', 140, 220)} />
            <NumberField label={t('Start weight')} unit={t('kg')} value={p.startWeight} min={50} max={250} onChange={number('startWeight', 50, 250)} />
            <NumberField label={t('Goal weight')} unit={t('kg')} value={p.goalWeight} min={40} max={250} onChange={number('goalWeight', 40, 250)} />
            <NumberField label={t('Steps a day at the start')} unit={t('steps')} value={p.currentSteps} min={0} max={40000} onChange={number('currentSteps', 0, 40000)} />
          </div>
        </details>
        <details><summary>{t('Health answers')}</summary>
          <div className="stack">
            <h3>{t('Conditions')}</h3><MultiChoice label={t('Conditions')} options={conditionOptions(s.settings.sex)} value={p.conditions} onChange={(x) => saveProfile({ ...p, conditions: x })} />
            <h3>{t('Medicines')}</h3><MultiChoice label={t('Medicines')} options={Object.entries(medicines) as [MedicineId, string][]} value={p.medicines} onChange={(x) => saveProfile({ ...p, medicines: x })} />
          </div>
        </details>
        <details><summary>{t('Start date')}</summary>
          <div className="stack"><label className="field"><span>{t('First Monday')}</span><input className="input" type="date" value={s.settings.startDate} onChange={(e) => { const d = e.target.value; if (d) saveSettings({ startDate: addDays(d, -weekday(d)) }); }} /></label>
            <p className="small muted">{t('Any date moves to the Monday of its week. Change it only before you start.')}</p></div>
        </details>
      </section>
      <button className="btn danger-btn" onClick={() => setErase(true)}>{t('Delete all my data')}</button>

      <Sheet open={restore !== null} onClose={() => setRestore(null)} title={t('Replace the data on this phone?')}>
        <p>{t('The backup replaces everything that is in the app now.')}</p>
        <button className="btn block" onClick={() => setRestore(null)}>{t('Cancel')}</button>
        <button className="btn block primary" onClick={async () => { try { await importBackup(await restore!.text()); toast(t('Backup restored')); } catch (e) { toast((e as Error).message); } setRestore(null); }}>{t('Replace with the backup')}</button>
      </Sheet>
      <Sheet open={erase} onClose={() => setErase(false)} title={t('Delete everything?')}>
        <p>{t('Weights, sessions, photos and settings are removed from this phone. This cannot be undone without a backup.')}</p>
        <button className="btn block" onClick={() => setErase(false)}>{t('Cancel')}</button>
        <button className="btn block danger-btn" onClick={async () => { await eraseEverything(); window.location.hash = '/'; }}>{t('Delete all my data')}</button>
      </Sheet>
    </main>
  );
}
