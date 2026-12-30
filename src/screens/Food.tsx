import { useState } from 'react';
import { flexibleMealRules, portionUnits, familyRules, restaurantRules } from '../data/food/portions';
import { getMeal } from '../data/food/meals';
import { ingredientById } from '../data/food/ingredients';
import { Bar, Check, Header, Sheet, thousands, toast, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { PROTEIN_TARGET } from '../logic/calories';
import { addDays, longDate, weekday } from '../logic/dates';
import { amountText, entriesOf, slotInfo, slotTime, type PlannedMeal } from '../logic/menu';
import { isRamadan, weekNumber } from '../logic/program';
import { WHEY_SCOOP, warningsFor, wheyScoops } from '../logic/supplements';
import { clampWeek, kcalTarget, menuFor, slotNutrition } from '../store/select';
import { updateDay, useApp } from '../store/store';

export function Food() {
  const s = useApp();
  const today = useToday();
  const [offset, setOffset] = useState(0);
  const [swap, setSwap] = useState<PlannedMeal | null>(null);
  const [other, setOther] = useState<PlannedMeal | null>(null);
  const start = s.settings.startDate;
  // Before the program starts, show its first day
  const base = weekNumber(today, start) === 0 ? start : today;
  const date = addDays(base, offset);
  const week = clampWeek(weekNumber(date, start));
  const menu = menuFor(s, date);
  const fasting = isRamadan(date, s.settings.ramadan);
  const day = s.days[date];
  const eaten = day?.eaten ?? [];
  const plan = menu.map((m) => slotNutrition(m, day)).reduce((a, b) => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein }), { kcal: 0, protein: 0 });
  const whey = day?.whey ?? 0;
  const scoops = wheyScoops(plan.protein);
  const milkAllergy = warningsFor('whey', s.profile?.conditions ?? [], s.profile?.medicines ?? []).find((w) => w.level === 'stop');
  const monday = addDays(date, -weekday(date));
  const flexDay = Array.from({ length: 7 }, (_, i) => addDays(monday, i)).find((d) => s.days[d]?.flexible);

  return (
    <main className="screen">
      <Header title="Food" sub={fasting ? 'Ramadan menu' : `Menu week ${((week - 1) % 4) + 1} of 4`} />
      <div className="row between card" style={{ padding: 8, display: 'flex' }}>
        <button className="icon-btn" aria-label="Day before" disabled={date <= start} onClick={() => setOffset(offset - 1)}><Icon name="back" /></button>
        <div className="strong">{date === today ? 'Today' : longDate(date)}</div>
        <button className="icon-btn" aria-label="Next day" onClick={() => setOffset(offset + 1)}><Icon name="next" /></button>
      </div>
      <section className="card">
        <div className="grid2">
          <div className="stat"><b className="num">{thousands(plan.kcal + whey * WHEY_SCOOP.kcal)}</b><span>kcal planned, target {thousands(kcalTarget(s, week))}</span></div>
          <div className="stat"><b className="num">{plan.protein + whey * WHEY_SCOOP.protein} g</b><span>protein planned, target {PROTEIN_TARGET} g</span></div>
        </div>
        <Bar label="Protein planned" value={plan.protein + whey * WHEY_SCOOP.protein} max={PROTEIN_TARGET} />
        {scoops > 0 && !milkAllergy && (
          <div className="note small">
            <span>{whey > 0 ? `Whey logged: ${whey} scoop${whey > 1 ? 's' : ''}.` : `Food gives ${plan.protein} g today. ${scoops === 1 ? 'One scoop' : 'Two scoops'} of whey can fill the gap, or add 120 g of chicken or tuna.`}</span>
            <button className="btn" onClick={() => updateDay(date, { whey: whey > 0 ? 0 : scoops })}>{whey > 0 ? 'Remove whey' : `Log ${scoops} scoop${scoops > 1 ? 's' : ''}`}</button>
          </div>
        )}
      </section>

      {menu.map((m) => {
        const custom = day?.custom?.[m.slot];
        const n = slotNutrition(m, day);
        return (
          <section key={m.slot} className="card">
            <div className="row top">
              <Check checked={eaten.includes(m.slot)} label={`${slotInfo[m.slot].name} eaten`} onChange={(v) => updateDay(date, { eaten: v ? [...eaten, m.slot] : eaten.filter((x) => x !== m.slot) })} />
              <div className="grow">
                <div className="small muted">{slotInfo[m.slot].name}, {slotTime(m.slot, fasting)}</div>
                <h3>{custom?.label ?? m.meal.name}</h3>
                <p className="small muted num">{n.kcal} kcal, {n.protein} g protein{custom && ' (estimate)'}</p>
              </div>
            </div>
            {!custom && (
              <details>
                <summary>Exact portions</summary>
                <table className="num small"><tbody>{entriesOf(m.grams).map(([id, g]) => <tr key={id}><td>{ingredientById[id].name}</td><td>{amountText(id, g)}</td></tr>)}</tbody></table>
                <p className="small" style={{ marginTop: 10 }}>{m.meal.how}</p>
              </details>
            )}
            <div className="grid2" style={{ gridTemplateColumns: 'auto minmax(0, 1fr)' }}>
              {custom
                ? <button className="btn" onClick={() => updateDay(date, (d) => { const c = { ...d.custom }; delete c[m.slot]; return { custom: c, flexible: d.flexible === m.slot ? undefined : d.flexible }; })}>Back to the plan</button>
                : <button className="btn" onClick={() => setSwap(m)}><Icon name="swap" /> Swap</button>}
              <button className="btn" onClick={() => setOther(m)}>{custom ? 'Change' : 'Ate something else'}</button>
            </div>
          </section>
        );
      })}
      <section className="card flush">
        <div className="divide">
          <a className="item" href="#/kitchen"><div className="grow"><div className="strong">Shopping list and cook sheet</div><div className="small muted">Share on WhatsApp</div></div><Icon name="next" /></a>
          <a className="item" href="#/portions"><div className="grow"><div className="strong">Restaurants and family meals</div><div className="small muted">Simple portion rules</div></div><Icon name="next" /></a>
        </div>
      </section>

      <Sheet open={swap !== null} onClose={() => setSwap(null)} title="Swap this meal">
        {swap && <SwapList m={swap} onPick={(id) => {
          updateDay(date, (d) => { const x = { ...d.swaps }; if (id === swap.plannedId) delete x[swap.slot]; else x[swap.slot] = id; return { swaps: x }; });
          setSwap(null);
        }} />}
      </Sheet>
      {other && <OtherMeal key={other.slot} m={other} flexTaken={flexDay !== undefined && !(flexDay === date && day?.flexible === other.slot)} onClose={() => setOther(null)}
        onSave={(c, flexible) => {
          updateDay(date, (d) => ({ custom: { ...d.custom, [other.slot]: c }, flexible: flexible ? other.slot : d.flexible === other.slot ? undefined : d.flexible, eaten: [...new Set([...(d.eaten ?? []), other.slot])] }));
          setOther(null);
          toast('Saved. Back to the plan at the next meal.');
        }} />}
    </main>
  );
}

function SwapList({ m, onPick }: { m: PlannedMeal; onPick: (id: string) => void }) {
  const planned = getMeal(m.plannedId);
  const ids = [...new Set([planned.id, ...planned.swaps, ...m.meal.swaps])].filter((id) => id !== m.meal.id).slice(0, 4);
  return (
    <>
      <p className="muted">Portions are resized to keep your calories the same.</p>
      {ids.map((id) => (
        <button key={id} className="btn block" style={{ justifyContent: 'space-between', textAlign: 'left' }} onClick={() => onPick(id)}>
          <span>{getMeal(id).name}{id === m.plannedId && <><br /><span className="small muted" style={{ fontWeight: 400 }}>Planned meal</span></>}</span><Icon name="next" />
        </button>
      ))}
    </>
  );
}

type Counts = Record<(typeof portionUnits)[number]['id'], number>;

function OtherMeal({ m, flexTaken, onClose, onSave }: { m: PlannedMeal; flexTaken: boolean; onClose: () => void; onSave: (c: { kcal: number; protein: number; label: string }, flexible: boolean) => void }) {
  const [counts, setCounts] = useState<Counts>({ palm: 1.5, fist: 1, thumb: 1, bread: 0, sweet: 0, drink: 0 });
  const kcal = Math.round(portionUnits.reduce((n, u) => n + u.kcal * counts[u.id], 0) / 10) * 10;
  const protein = Math.round(portionUnits.reduce((n, u) => n + u.protein * counts[u.id], 0));
  return (
    <Sheet open onClose={onClose} title="What did you eat?">
      <p className="muted">Count with your hand. An estimate is enough.</p>
      <div className="divide">
        {portionUnits.map((u) => (
          <div key={u.id} className="item">
            <div className="grow"><div className="strong">{u.name}</div><div className="small muted">{u.what}</div></div>
            <div className="row" style={{ gap: 4 }}>
              <button className="icon-btn" aria-label={`Less: ${u.name}`} disabled={counts[u.id] === 0} onClick={() => setCounts({ ...counts, [u.id]: Math.max(0, counts[u.id] - 0.5) })}><Icon name="minus" /></button>
              <b className="num" style={{ minWidth: 30, textAlign: 'center' }}>{counts[u.id]}</b>
              <button className="icon-btn" aria-label={`More: ${u.name}`} onClick={() => setCounts({ ...counts, [u.id]: counts[u.id] + 0.5 })}><Icon name="plus" /></button>
            </div>
          </div>
        ))}
      </div>
      <p className="strong num">About {thousands(kcal)} kcal and {protein} g protein. Planned: {m.kcal} kcal.</p>
      <button className="btn primary big block" disabled={kcal === 0} onClick={() => onSave({ kcal, protein, label: 'Ate something else' }, false)}>Save</button>
      <button className="btn block" disabled={flexTaken || kcal === 0} onClick={() => onSave({ kcal, protein, label: 'Flexible meal' }, true)}>{flexTaken ? 'Flexible meal already used this week' : 'Save as my flexible meal of the week'}</button>
    </Sheet>
  );
}

export function Portions() {
  return (
    <main className="screen">
      <Header back="/food" title="Restaurants and family meals" sub="Your hand is your scale." />
      <section className="card flush" style={{ paddingTop: 14 }}>
        <h2>One meal for you</h2>
        <div className="divide">{portionUnits.map((u) => <div key={u.id} className="item"><div className="grow"><div className="strong">{u.name}: <span className="accent">{u.target.charAt(0).toLowerCase() + u.target.slice(1)}</span></div><div className="small muted">{u.what} About {u.kcal} kcal.</div></div></div>)}</div>
      </section>
      <section className="card"><h2>At a restaurant</h2><ul>{restaurantRules.map((r) => <li key={r}>{r}</li>)}</ul></section>
      <section className="card"><h2>With family</h2><ul>{familyRules.map((r) => <li key={r}>{r}</li>)}</ul></section>
      <section className="card"><h2>Your flexible meal</h2><ul>{flexibleMealRules.map((r) => <li key={r}>{r}</li>)}</ul></section>
    </main>
  );
}

