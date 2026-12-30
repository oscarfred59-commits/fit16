import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { isoDate } from '../logic/dates';
import { Icon } from './icons';
import { dec, t } from '../i18n';
import { ThemeButton } from './ThemeButton';

// ---------- Router (addresses look like #/food) ----------

const hash = () => window.location.hash.slice(1) || '/';
export function useRoute(): string {
  return useSyncExternalStore((l) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l); }, hash);
}
export const go = (path: string) => { window.location.hash = path; };
export const replace = (path: string) => { window.location.replace(`#${path}`); };

/** Goes back inside the app, or to a safe screen when there is no history */
export function goBack(fallback = '/') {
  if (window.history.length > 1) window.history.back();
  else go(fallback);
}

// ---------- Time ----------

/** Today's date. Changes at midnight and when the app comes back to the front. */
export function useToday(): string {
  const [today, setToday] = useState(() => isoDate(new Date()));
  useEffect(() => {
    const update = () => setToday(isoDate(new Date()));
    const id = setInterval(update, 30_000);
    document.addEventListener('visibilitychange', update);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', update); };
  }, []);
  return today;
}

export function useNow(active: boolean, every = 250): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [active, every]);
  return now;
}

export const mmss = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// ---------- Toast ----------

let toastText = '';
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const toastListeners = new Set<() => void>();
export function toast(text: string) {
  toastText = text;
  toastListeners.forEach((l) => l());
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastText = ''; toastListeners.forEach((l) => l()); }, 4000);
}
export function Toast() {
  const text = useSyncExternalStore((l) => { toastListeners.add(l); return () => toastListeners.delete(l); }, () => toastText);
  return <div role="status" aria-live="polite">{text && <div className="toast">{text}</div>}</div>;
}

// ---------- Building blocks ----------

export function Header({ title, sub, back }: { title: string; sub?: ReactNode; back?: string | true }) {
  return (
    <header className="row top">
      {back && <button className="icon-btn" aria-label={t('Back')} onClick={() => (back === true ? goBack() : go(back))}><Icon name="back" /></button>}
      <div className="grow stack-s">
        <h1>{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {!back && <ThemeButton />}
    </header>
  );
}

export function Check({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className="check" role="checkbox" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}>
      <span>{checked && <Icon name="check" size={20} />}</span>
    </button>
  );
}

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <div className="row between">
      <div className="grow"><div className="strong">{label}</div>{hint && <div className="small muted">{hint}</div>}</div>
      <button className="switch" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} />
    </div>
  );
}

export function Choice<T extends string | number>({ options, value, onChange, label }: { options: [T, string][]; value: T | undefined; onChange: (v: T) => void; label: string }) {
  return (
    <div className="chips" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => <button key={v} className="chip" role="radio" aria-checked={v === value} onClick={() => onChange(v)}>{t(text)}</button>)}
    </div>
  );
}

export function MultiChoice<T extends string>({ options, value, onChange, label }: { options: [T, string][]; value: T[]; onChange: (v: T[]) => void; label: string }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} className="chip" aria-pressed={value.includes(v)} onClick={() => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])}>{t(text)}</button>
      ))}
    </div>
  );
}

/** Accepts "82,5" and "82.5" */
export const parseNumber = (text: string): number | undefined => {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(n) ? undefined : n;
};

export function NumberField({ label, unit, value, onChange, hint, min, max }: {
  label: string; unit: string; value: number | undefined; onChange: (v: number | undefined) => void; hint?: string; min?: number; max?: number;
}) {
  const [text, setText] = useState(value === undefined ? '' : dec(value));
  const last = useRef(value);
  useEffect(() => {
    if (value !== last.current) { setText(value === undefined ? '' : dec(value)); last.current = value; }
  }, [value]);
  const wrong = value !== undefined && ((min !== undefined && value < min) || (max !== undefined && value > max));
  return (
    <label className="field">
      <span>{label}</span>
      <div className="with-unit">
        <input className="input num" inputMode="decimal" autoComplete="off" value={text} aria-invalid={wrong}
          onChange={(e) => { setText(e.target.value); const n = parseNumber(e.target.value); last.current = n; onChange(n); }} />
        <em>{unit}</em>
      </div>
      {wrong ? <small className="danger">{t('Enter a number from {0} to {1}.', min ?? 0, max ?? '')}</small> : hint && <small className="muted">{hint}</small>}
    </label>
  );
}

export function Stepper({ value, step, unit, onChange, label, min = 0 }: { value: number; step: number; unit: string; onChange: (v: number) => void; label: string; min?: number }) {
  const [text, setText] = useState(dec(value));
  useEffect(() => { if (parseNumber(text) !== value) setText(dec(value)); }, [value]); // eslint-disable-line
  const move = (d: number) => {
    const n = Math.max(min, Math.round((value + d) * 100) / 100);
    setText(dec(n));
    onChange(n);
  };
  return (
    <div className="stepper">
      <button aria-label={t('Less {0}', label)} onClick={() => move(-step)}><Icon name="minus" /></button>
      <div>
        <input className="num" inputMode="decimal" aria-label={label} value={text} onFocus={(e) => e.target.select()}
          onChange={(e) => { setText(e.target.value); const n = parseNumber(e.target.value); if (n !== undefined && n >= min) onChange(n); }}
          onBlur={() => setText(dec(value))} />
        <small>{unit}</small>
      </div>
      <button aria-label={t('More {0}', label)} onClick={() => move(step)}><Icon name="plus" /></button>
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && d && !d.open) d.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  if (!open) return null;
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet-body">
        <div className="row between">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label={t('Close')} onClick={onClose}><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return <div className="bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemax={Math.round(max)}><i style={{ width: `${pct}%` }} /></div>;
}

// ---------- Sharing and files ----------

export async function shareText(title: string, text: string) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return;
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return;
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(t('Copied'));
  } catch {
    toast(t('Copying did not work. Use Share instead.'));
  }
}

export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export const fmtKg = (v: number) => t('{0} kg', dec(Math.round(v * 10) / 10, 1));
export { thousands } from '../i18n';
