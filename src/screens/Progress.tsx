import { useEffect, useMemo, useState } from 'react';
import { getExercise } from '../data/exercises';
import { LineChart, type Point } from '../components/Chart';
import { fmtKg, Header, NumberField, Sheet, toast, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { addDays, daysBetween, shortDate } from '../logic/dates';
import { bestMax } from '../logic/progression';
import { programEnd, weekNumber } from '../logic/program';
import { addPhoto, loadPhotos, removePhoto, updateDay, useApp } from '../store/store';
import type { AppState, Photo } from '../store/types';
import { dec, msg, t } from '../i18n';
import { tx } from '../i18n/tx';

/** For each weigh-in: the average of the 7 days that end on that day (at least 3 weigh-ins) */
export function rollingAverage(points: Point[]): Point[] {
  return points.flatMap((p) => {
    const window = points.filter((x) => { const d = daysBetween(x.date, p.date); return d >= 0 && d < 7; });
    return window.length >= 3 ? [{ date: p.date, value: window.reduce((s, x) => s + x.value, 0) / window.length }] : [];
  });
}

const series = (s: AppState, key: 'weight' | 'waist'): Point[] =>
  Object.values(s.days).filter((d) => d[key]).map((d) => ({ date: d.date, value: d[key]! })).sort((a, b) => a.date.localeCompare(b.date));

export function Progress() {
  const s = useApp();
  const today = useToday();
  const p = s.profile!;
  const weights = useMemo(() => series(s, 'weight'), [s]);
  const waists = useMemo(() => series(s, 'waist'), [s]);
  const average = useMemo(() => rollingAverage(weights), [weights]);
  const now = average[average.length - 1]?.value ?? weights[weights.length - 1]?.value ?? p.startWeight;
  const lost = p.startWeight - now;
  const start = s.settings.startDate;
  const from = weights[0] && weights[0].date < start ? weights[0].date : start;
  const end = programEnd(start) > today ? programEnd(start) : today;
  // Zoom in on the part that has data at the beginning, then show all 16 weeks
  const to = weekNumber(today, start) <= 4 ? addDays(start, 27) : weekNumber(today, start) <= 8 ? addDays(start, 55) : end;
  const [adding, setAdding] = useState(false);
  const [waist, setWaist] = useState<number>();
  const sessions = s.sessions.filter((x) => x.sessionId !== 'extra').length;

  return (
    <main className="screen">
      <Header title={t('Progress')} />
      <section className="card">
        <div className="grid3">
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{dec(now, 1)}</b><span>{average.length ? t('kg, 7-day avg') : t('kg now')}</span></div>
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{dec(Math.abs(lost), 1)}</b><span>{lost >= 0 ? t('kg lost') : t('kg gained')}</span></div>
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{dec(Math.max(0, now - p.goalWeight), 1)}</b><span>{t('kg to goal')}</span></div>
        </div>
        <h2>{t('Weight')}</h2>
        {weights.length > 0 ? (
          <>
            <div className="legend"><span>{tx('{0}7-day average', <i />)}</span><span>{tx('{0}Each day', <i className="raw" />)}</span><span>{tx('{0}Goal', <i className="goal" />)}</span></div>
            <LineChart label={t('Weight chart. Now {0}, goal {1}', fmtKg(now), fmtKg(p.goalWeight))} line={average} raw={weights} goal={{ value: p.goalWeight, label: t('Goal {0} kg', dec(p.goalWeight)) }} from={from} to={to} unit={t('kg')} />
            {average.length === 0 && <p className="small muted">{t('The average line starts after 3 weigh-ins in one week.')}</p>}
          </>
        ) : <p className="muted">{t('Log your morning weight on Today, and the chart appears here.')}</p>}
      </section>

      <section className="card">
        <div className="row between"><h2>{t('Waist')}</h2><button className="btn" onClick={() => { setWaist(undefined); setAdding(true); }}>{t('Add')}</button></div>
        {waists.length > 1 ? <LineChart label={t('Waist chart')} line={waists} from={waists[0].date < start ? waists[0].date : start} to={to} unit={t('cm')} />
          : <p className="muted">{waists.length === 1 ? t('First measure: {0} cm on {1}. The chart starts with the second one.', dec(waists[0].value), shortDate(waists[0].date)) : t('Measure at your navel once a week.')}</p>}
      </section>

      <Strength s={s} />
      <section className="card"><div className="stat"><b className="num">{sessions}</b><span>{t('of 112 sessions done')}</span></div></section>
      <Photos today={today} />

      <Sheet open={adding} onClose={() => setAdding(false)} title={t('Waist today')}>
        <NumberField label={t('Waist')} unit={t('cm')} value={waist} onChange={setWaist} min={50} max={200} hint={t('At your navel, relaxed, after breathing out.')} />
        <button className="btn primary big block" disabled={!waist || waist < 50 || waist > 200} onClick={() => { updateDay(today, { waist }); setAdding(false); }}>{t('Save')}</button>
      </Sheet>
    </main>
  );
}

function Strength({ s }: { s: AppState }) {
  const lifts = useMemo(() => {
    const map = new Map<string, Point[]>();
    for (const x of s.sessions) for (const e of x.exercises) {
      const max = bestMax(e);
      if (max > 0) map.set(e.exerciseId, [...(map.get(e.exerciseId) ?? []).filter((p) => p.date !== x.date), { date: x.date, value: max }]);
    }
    return [...map].sort((a, b) => b[1].length - a[1].length);
  }, [s.sessions]);
  const [id, setId] = useState<string>();
  const current = lifts.find(([x]) => x === id) ?? lifts[0];
  if (!current) return <section className="card"><h2>{t('Strength')}</h2><p className="muted">{t('Log your first lifting session to see your strength here.')}</p></section>;
  const [ex, points] = current;
  const change = points[points.length - 1].value - points[0].value;
  const from = points[0].date;
  const last = points[points.length - 1].date;
  return (
    <section className="card">
      <h2>{t('Strength')}</h2>
      <label className="field"><span className="sr">{t('Exercise')}</span>
        <select className="input" value={ex} onChange={(e) => setId(e.target.value)}>{lifts.map(([x]) => <option key={x} value={x}>{t(getExercise(x).name)}</option>)}</select></label>
      <p className="small muted">{t('Estimated best single rep, from your sets.')} {points.length > 1 && t(change >= 0 ? msg('Up {0} kg since {1}.') : msg('Down {0} kg since {1}.'), dec(Math.abs(change), 1), shortDate(from))}</p>
      {points.length > 1 ? <LineChart key={ex} label={t('Strength for {0}', t(getExercise(ex).name))} line={points} from={from} to={last} unit={t('kg')} />
        : <p className="num">{tx('{0} on {1}. The chart starts with your second session.', <b>{tx('{0} kg', dec(points[0].value, 1))}</b>, shortDate(from))}</p>}
    </section>
  );
}

async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error(t('Could not read this photo.')))), 'image/jpeg', 0.85));
}

const views: Photo['view'][] = ['front', 'side', 'back'];
const viewNames: Record<Photo['view'], string> = { front: msg('Front'), side: msg('Side'), back: msg('From behind') };

function Photos({ today }: { today: string }) {
  const [photos, setPhotos] = useState<(Photo & { url: string })[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const refresh = async () => {
    const list = await loadPhotos();
    setPhotos((old) => { old.forEach((o) => URL.revokeObjectURL(o.url)); return list.map((x) => ({ ...x, url: URL.createObjectURL(x.blob) })); });
  };
  useEffect(() => { void refresh(); }, []);
  const add = async (view: Photo['view'], file: File | undefined) => {
    if (!file) return;
    try {
      await addPhoto({ id: `${today}-${view}`, date: today, view, blob: await shrink(file) });
      await refresh();
    } catch { toast(t('This photo could not be saved. Try another one.')); }
  };
  const picked = photos.find((p) => p.id === open);
  const first = picked && photos.find((p) => p.view === picked.view);
  return (
    <section className="card">
      <h2>{t('Photos')}</h2>
      <p className="small muted">{t('They stay on this phone and are never uploaded. Same place, same light, every 4 weeks.')}</p>
      <div className="grid3">
        {views.map((v) => (
          <label key={v} className="btn" style={{ cursor: 'pointer', padding: 10 }}>
            <Icon name="plus" size={20} />{t(viewNames[v])}
            <input type="file" accept="image/*" className="sr" onChange={(e) => { void add(v, e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        ))}
      </div>
      {photos.length > 0 && <div className="photos">{[...photos].reverse().map((p) => <button key={p.id} onClick={() => setOpen(p.id)}><img src={p.url} alt={t('{0} on {1}', t(viewNames[p.view]), shortDate(p.date))} /><small>{shortDate(p.date)}</small></button>)}</div>}
      <Sheet open={picked !== undefined} onClose={() => setOpen(null)} title={picked ? t(viewNames[picked.view]) : ''}>
        {picked && first && (
          <>
            <div className="photos" style={{ gridTemplateColumns: first.id === picked.id ? '1fr' : '1fr 1fr' }}>
              {(first.id === picked.id ? [picked] : [first, picked]).map((p) => <figure key={p.id} style={{ margin: 0 }}><img src={p.url} alt={t('{0} on {1}', t(viewNames[p.view]), shortDate(p.date))} /><small>{shortDate(p.date)}</small></figure>)}
            </div>
            <button className="btn danger-btn" onClick={async () => { await removePhoto(picked.id); setOpen(null); await refresh(); }}>{tx('Delete the photo from {0}', shortDate(picked.date))}</button>
          </>
        )}
      </Sheet>
    </section>
  );
}
