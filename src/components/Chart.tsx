import { useState } from 'react';
import { daysBetween, shortDate } from '../logic/dates';
import { dec, t } from '../i18n';
import { tx } from '../i18n/tx';

export interface Point {
  date: string;
  value: number;
}

interface Props {
  line: Point[];
  /** Small grey points, for example daily weights */
  raw?: Point[];
  goal?: { value: number; label: string };
  from: string;
  to: string;
  unit: string;
  label: string;
}

const W = 340;
const H = 210;
const pad = { l: 38, r: 12, t: 16, b: 26 };

export function niceTicks(min: number, max: number): number[] {
  const span = Math.max(max - min, 1);
  const step = [0.5, 1, 2, 5, 10, 20, 25, 50].find((s) => span / s <= 5) ?? 100;
  const start = Math.floor(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + step * 0.999; v += step) out.push(Math.round(v * 10) / 10);
  return out;
}

export function LineChart({ line, raw = [], goal, from, to, unit, label }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const values = [...line, ...raw].map((p) => p.value).concat(goal ? [goal.value] : []);
  const ticks = niceTicks(Math.min(...values), Math.max(...values));
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];
  const days = Math.max(1, daysBetween(from, to));
  const x = (date: string) => pad.l + (daysBetween(from, date) / days) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo || 1)) * (H - pad.t - pad.b);
  const points = line.length ? line : raw;
  const last = points[points.length - 1];
  const active = picked !== null ? points[picked] : undefined;

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    points.forEach((p, i) => { if (Math.abs(x(p.date) - px) < Math.abs(x(points[best].date) - px)) best = i; });
    setPicked(best);
  };

  return (
    <div className="stack-s">
      <p className="small num" style={{ minHeight: 21 }}>
        {active ? <><b>{dec(active.value, 1)} {unit}</b> <span className="muted">{tx('on {0}', shortDate(active.date))}</span></> : <span className="muted">{t('Touch the chart to see a value')}</span>}
      </p>
      <svg className="chart" direction="ltr" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} onPointerDown={pick} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'mouse') pick(e); }}>
        {ticks.map((v) => (
          <g key={v}>
            <line className="grid" x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end">{dec(v)}</text>
          </g>
        ))}
        <text x={pad.l} y={H - 6}>{shortDate(from)}</text>
        <text x={W - pad.r} y={H - 6} textAnchor="end">{shortDate(to)}</text>
        {goal && (
          <g>
            <line className="goal" x1={pad.l} x2={W - pad.r} y1={y(goal.value)} y2={y(goal.value)} />
            <text x={W - pad.r} y={y(goal.value) - 6} textAnchor="end">{goal.label}</text>
          </g>
        )}
        {raw.map((p) => <circle key={p.date} className="raw" cx={x(p.date)} cy={y(p.value)} r="2.5" />)}
        {line.length > 1 && <path className="line" d={line.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)} ${y(p.value).toFixed(1)}`).join('')} />}
        {line.length > 0 && last && <circle className="dot" cx={x(last.date)} cy={y(last.value)} r="5" />}
        {active && <line className="hit" x1={x(active.date)} x2={x(active.date)} y1={pad.t} y2={H - pad.b} />}
        {active && <circle className="dot" cx={x(active.date)} cy={y(active.value)} r="5" />}
      </svg>
      <details>
        <summary className="small">{t('Show as a table')}</summary>
        <table className="num small"><tbody>{[...points].reverse().map((p, i) => <tr key={i}><td>{shortDate(p.date)}</td><td>{dec(p.value, 1)} {unit}</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}
