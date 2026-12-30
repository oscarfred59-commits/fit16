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
      <Header title="Progress" />
      <section className="card">
        <div className="grid3">
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{now.toFixed(1)}</b><span>{average.length ? 'kg, 7-day avg' : 'kg now'}</span></div>
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{Math.abs(lost).toFixed(1)}</b><span>kg {lost >= 0 ? 'lost' : 'gained'}</span></div>
          <div className="stat"><b className="num" style={{ fontSize: 24 }}>{Math.max(0, now - p.goalWeight).toFixed(1)}</b><span>kg to goal</span></div>
        </div>
        <h2>Weight</h2>
        {weights.length > 0 ? (
          <>
            <div className="legend"><span><i />7-day average</span><span><i className="raw" />Each day</span><span><i className="goal" />Goal</span></div>
            <LineChart label={`Weight chart. Now ${fmtKg(now)}, goal ${fmtKg(p.goalWeight)}`} line={average} raw={weights} goal={{ value: p.goalWeight, label: `Goal ${p.goalWeight} kg` }} from={from} to={to} unit="kg" />
            {average.length === 0 && <p className="small muted">The average line starts after 3 weigh-ins in one week.</p>}
          </>
        ) : <p className="muted">Log your morning weight on Today, and the chart appears here.</p>}
      </section>

      <section className="card">
        <div className="row between"><h2>Waist</h2><button className="btn" onClick={() => { setWaist(undefined); setAdding(true); }}>Add</button></div>
        {waists.length > 1 ? <LineChart label="Waist chart" line={waists} from={waists[0].date < start ? waists[0].date : start} to={to} unit="cm" />
          : <p className="muted">{waists.length === 1 ? `First measure: ${waists[0].value} cm on ${shortDate(waists[0].date)}. The chart starts with the second one.` : 'Measure at your navel once a week.'}</p>}
      </section>

      <Strength s={s} />
      <section className="card"><div className="stat"><b className="num">{sessions}</b><span>of 112 sessions done</span></div></section>
      <Photos today={today} />

      <Sheet open={adding} onClose={() => setAdding(false)} title="Waist today">
        <NumberField label="Waist" unit="cm" value={waist} onChange={setWaist} min={50} max={200} hint="At your navel, relaxed, after breathing out." />
        <button className="btn primary big block" disabled={!waist || waist < 50 || waist > 200} onClick={() => { updateDay(today, { waist }); setAdding(false); }}>Save</button>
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
  if (!current) return <section className="card"><h2>Strength</h2><p className="muted">Log your first lifting session to see your strength here.</p></section>;
  const [ex, points] = current;
  const change = points[points.length - 1].value - points[0].value;
  const from = points[0].date;
  const last = points[points.length - 1].date;
  return (
    <section className="card">
      <h2>Strength</h2>
      <label className="field"><span className="sr">Exercise</span>
        <select className="input" value={ex} onChange={(e) => setId(e.target.value)}>{lifts.map(([x]) => <option key={x} value={x}>{getExercise(x).name}</option>)}</select></label>
      <p className="small muted">Estimated best single rep, from your sets.{points.length > 1 && ` ${change >= 0 ? 'Up' : 'Down'} ${Math.abs(change).toFixed(1)} kg since ${shortDate(from)}.`}</p>
      {points.length > 1 ? <LineChart key={ex} label={`Strength for ${getExercise(ex).name}`} line={points} from={from} to={last} unit="kg" />
        : <p className="num"><b>{points[0].value.toFixed(1)} kg</b> on {shortDate(from)}. The chart starts with your second session.</p>}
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
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read this photo.'))), 'image/jpeg', 0.85));
}

const views: Photo['view'][] = ['front', 'side', 'back'];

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
    } catch { toast('This photo could not be saved. Try another one.'); }
  };
  const picked = photos.find((p) => p.id === open);
  const first = picked && photos.find((p) => p.view === picked.view);
  return (
    <section className="card">
      <h2>Photos</h2>
      <p className="small muted">They stay on this phone and are never uploaded. Same place, same light, every 4 weeks.</p>
      <div className="grid3">
        {views.map((v) => (
          <label key={v} className="btn" style={{ cursor: 'pointer', padding: 10 }}>
            <Icon name="plus" size={20} />{v.charAt(0).toUpperCase() + v.slice(1)}
            <input type="file" accept="image/*" className="sr" onChange={(e) => { void add(v, e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        ))}
      </div>
      {photos.length > 0 && <div className="photos">{[...photos].reverse().map((p) => <button key={p.id} onClick={() => setOpen(p.id)}><img src={p.url} alt={`${p.view} on ${shortDate(p.date)}`} /><small>{shortDate(p.date)}</small></button>)}</div>}
      <Sheet open={picked !== undefined} onClose={() => setOpen(null)} title={picked ? `${picked.view.charAt(0).toUpperCase()}${picked.view.slice(1)}` : ''}>
        {picked && first && (
          <>
            <div className="photos" style={{ gridTemplateColumns: first.id === picked.id ? '1fr' : '1fr 1fr' }}>
              {(first.id === picked.id ? [picked] : [first, picked]).map((p) => <figure key={p.id} style={{ margin: 0 }}><img src={p.url} alt={`${p.view} on ${shortDate(p.date)}`} /><small>{shortDate(p.date)}</small></figure>)}
            </div>
            <button className="btn danger-btn" onClick={async () => { await removePhoto(picked.id); setOpen(null); await refresh(); }}>Delete the photo from {shortDate(picked.date)}</button>
          </>
        )}
      </Sheet>
    </section>
  );
}
