import { useState } from 'react';
import { flexibleMealRules, unitsFor, type PortionUnit, familyRules, restaurantRules } from '../data/food/portions';
import { getMeal } from '../data/food/meals';
import { ingredientById } from '../data/food/ingredients';
import { Bar, Check, Header, Sheet, thousands, toast, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { addDays, longDate, weekday } from '../logic/dates';
import { amountText, entriesOf, slotInfo, slotTime, type PlannedMeal } from '../logic/menu';
import { isRamadan, weekNumber } from '../logic/program';
import { WHEY_SCOOP, warningsFor, wheyScoops } from '../logic/supplements';
import { clampWeek, kcalTarget, menuFor, slotNutrition, proteinFor } from '../store/select';
import { updateDay, useApp } from '../store/store';
import { comma, dec, getLang, msg, t } from '../i18n';
import { tx } from '../i18n/tx';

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
  const scoops = wheyScoops(plan.protein, proteinFor(s));
  const milkAllergy = warningsFor('whey', s.profile?.conditions ?? [], s.profile?.medicines ?? []).find((w) => w.level === 'stop');
  const monday = addDays(date, -weekday(date));
  const flexDay = Array.from({ length: 7 }, (_, i) => addDays(monday, i)).find((d) => s.days[d]?.flexible);

  return (
    <main className="screen">
      <Header title={t('Food')} sub={fasting ? t('Ramadan menu') : t('Menu week {0} of 4', ((week - 1) % 4) + 1)} />
      <div className="row between card" style={{ padding: 8, display: 'flex' }}>
        <button className="icon-btn" aria-label={t('Day before')} disabled={date <= start} onClick={() => setOffset(offset - 1)}><Icon name="back" /></button>
        <div className="strong">{date === today ? t('Today') : longDate(date)}</div>
        <button className="icon-btn" aria-label={t('Next day')} onClick={() => setOffset(offset + 1)}><Icon name="next" /></button>
      </div>
      <section className="card">
        <div className="grid2">
          <div className="stat"><b className="num">{thousands(plan.kcal + whey * WHEY_SCOOP.kcal)}</b><span>{tx('kcal planned, target {0}', thousands(kcalTarget(s, week)))}</span></div>
          <div className="stat"><b className="num">{tx('{0} g', plan.protein + whey * WHEY_SCOOP.protein)}</b><span>{tx('protein planned, target {0} g', proteinFor(s))}</span></div>
        </div>
        <Bar label={t('Protein planned')} value={plan.protein + whey * WHEY_SCOOP.protein} max={proteinFor(s)} />
        {scoops > 0 && !milkAllergy && (
          <div className="note small">
            <span>{whey > 0 ? whey > 1 ? t('Whey logged: {0} scoops.', whey) : t('Whey logged: 1 scoop.') : t('Food gives {0} g today. {1} of whey can fill the gap, or add 120 g of chicken or tuna.', plan.protein, scoops === 1 ? t('One scoop') : t('Two scoops'))}</span>
            <button className="btn" onClick={() => updateDay(date, { whey: whey > 0 ? 0 : scoops })}>{whey > 0 ? t('Remove whey') : scoops > 1 ? t('Log {0} scoops', scoops) : t('Log 1 scoop')}</button>
          </div>
        )}
      </section>

      {menu.map((m) => {
        const custom = day?.custom?.[m.slot];
        const n = slotNutrition(m, day);
        return (
          <section key={m.slot} className="card">
            <div className="row top">
              <Check checked={eaten.includes(m.slot)} label={t('{0} eaten', t(slotInfo[m.slot].name))} onChange={(v) => updateDay(date, { eaten: v ? [...eaten, m.slot] : eaten.filter((x) => x !== m.slot) })} />
              <div className="grow">
                <div className="small muted">{t(slotInfo[m.slot].name)}{comma()}{t(slotTime(m.slot, fasting))}</div>
                <h3>{t(custom?.label ?? m.meal.name)}</h3>
                <p className="small muted num">{tx('{0} kcal, {1} g protein{2}', n.kcal, n.protein, custom && t(' (estimate)'))}</p>
              </div>
            </div>
            {!custom && (
              <details>
                <summary>{t('Exact portions')}</summary>
                <table className="num small"><tbody>{entriesOf(m.grams).map(([id, g]) => <tr key={id}><td>{t(ingredientById[id].name)}</td><td>{amountText(id, g, getLang())}</td></tr>)}</tbody></table>
                <p className="small" style={{ marginTop: 10 }}>{t(m.meal.how)}</p>
              </details>
            )}
            <div className="grid2" style={{ gridTemplateColumns: 'auto minmax(0, 1fr)' }}>
              {custom
                ? <button className="btn" onClick={() => updateDay(date, (d) => { const c = { ...d.custom }; delete c[m.slot]; return { custom: c, flexible: d.flexible === m.slot ? undefined : d.flexible }; })}>{t('Back to the plan')}</button>
                : <button className="btn" onClick={() => setSwap(m)}>{tx('{0} Swap', <Icon name="swap" />)}</button>}
              <button className="btn" onClick={() => setOther(m)}>{custom ? t('Change') : t('Ate something else')}</button>
            </div>
          </section>
        );
      })}
      <section className="card flush">
        <div className="divide">
          <a className="item" href="#/kitchen"><div className="grow"><div className="strong">{t('Shopping list and cook sheet')}</div><div className="small muted">{t('Share on WhatsApp')}</div></div><Icon name="next" /></a>
          <a className="item" href="#/portions"><div className="grow"><div className="strong">{t('Restaurants and family meals')}</div><div className="small muted">{t('Simple portion rules')}</div></div><Icon name="next" /></a>
        </div>
      </section>

      <Sheet open={swap !== null} onClose={() => setSwap(null)} title={t('Swap this meal')}>
        {swap && <SwapList m={swap} onPick={(id) => {
          updateDay(date, (d) => { const x = { ...d.swaps }; if (id === swap.plannedId) delete x[swap.slot]; else x[swap.slot] = id; return { swaps: x }; });
          setSwap(null);
        }} />}
      </Sheet>
      {other && <OtherMeal key={other.slot} m={other} flexTaken={flexDay !== undefined && !(flexDay === date && day?.flexible === other.slot)} onClose={() => setOther(null)}
        onSave={(c, flexible) => {
          updateDay(date, (d) => ({ custom: { ...d.custom, [other.slot]: c }, flexible: flexible ? other.slot : d.flexible === other.slot ? undefined : d.flexible, eaten: [...new Set([...(d.eaten ?? []), other.slot])] }));
          setOther(null);
          toast(t('Saved. Back to the plan at the next meal.'));
        }} />}
    </main>
  );
}

function SwapList({ m, onPick }: { m: PlannedMeal; onPick: (id: string) => void }) {
  const planned = getMeal(m.plannedId);
  const ids = [...new Set([planned.id, ...planned.swaps, ...m.meal.swaps])].filter((id) => id !== m.meal.id).slice(0, 4);
  return (
    <>
      <p className="muted">{t('Portions are resized to keep your calories the same.')}</p>
      {ids.map((id) => (
        <button key={id} className="btn block" style={{ justifyContent: 'space-between', textAlign: 'start' }} onClick={() => onPick(id)}>
          <span>{t(getMeal(id).name)}{id === m.plannedId && <><br /><span className="small muted" style={{ fontWeight: 400 }}>{t('Planned meal')}</span></>}</span><Icon name="next" />
        </button>
      ))}
    </>
  );
}

type Counts = Record<PortionUnit['id'], number>;

function OtherMeal({ m, flexTaken, onClose, onSave }: { m: PlannedMeal; flexTaken: boolean; onClose: () => void; onSave: (c: { kcal: number; protein: number; label: string }, flexible: boolean) => void }) {
  const portionUnits = unitsFor(useApp().settings.sex);
  const [counts, setCounts] = useState<Counts>({ palm: 1.5, fist: 1, thumb: 1, bread: 0, sweet: 0, drink: 0 });
  const kcal = Math.round(portionUnits.reduce((n, u) => n + u.kcal * counts[u.id], 0) / 10) * 10;
  const protein = Math.round(portionUnits.reduce((n, u) => n + u.protein * counts[u.id], 0));
  return (
    <Sheet open onClose={onClose} title={t('What did you eat?')}>
      <p className="muted">{t('Count with your hand. An estimate is enough.')}</p>
      <div className="divide">
        {portionUnits.map((u) => (
          <div key={u.id} className="item">
            <div className="grow"><div className="strong">{t(u.name)}</div><div className="small muted">{t(u.what, u.grams ?? '')}</div></div>
            <div className="row" style={{ gap: 4 }}>
              <button className="icon-btn" aria-label={t('Less {0}', t(u.name))} disabled={counts[u.id] === 0} onClick={() => setCounts({ ...counts, [u.id]: Math.max(0, counts[u.id] - 0.5) })}><Icon name="minus" /></button>
              <b className="num" style={{ minWidth: 30, textAlign: 'center' }}>{dec(counts[u.id])}</b>
              <button className="icon-btn" aria-label={t('More {0}', t(u.name))} onClick={() => setCounts({ ...counts, [u.id]: counts[u.id] + 0.5 })}><Icon name="plus" /></button>
            </div>
          </div>
        ))}
      </div>
      <p className="strong num">{tx('About {0} kcal and {1} g protein. Planned: {2} kcal.', thousands(kcal), protein, m.kcal)}</p>
      <button className="btn primary big block" disabled={kcal === 0} onClick={() => onSave({ kcal, protein, label: msg('Ate something else') }, false)}>{t('Save')}</button>
      <button className="btn block" disabled={flexTaken || kcal === 0} onClick={() => onSave({ kcal, protein, label: msg('Flexible meal') }, true)}>{flexTaken ? t('Flexible meal already used this week') : t('Save as my flexible meal of the week')}</button>
    </Sheet>
  );
}

export function Portions() {
  const portionUnits = unitsFor(useApp().settings.sex);
  return (
    <main className="screen">
      <Header back="/food" title={t('Restaurants and family meals')} sub={t('Your hand is your scale.')} />
      <section className="card flush" style={{ paddingTop: 14 }}>
        <h2>{t('One meal for you')}</h2>
        <div className="divide">{portionUnits.map((u) => <div key={u.id} className="item"><div className="grow"><div className="strong">{t(u.name)}: <span className="accent">{t(u.target).charAt(0).toLowerCase() + t(u.target).slice(1)}</span></div><div className="small muted">{tx('{0} About {1} kcal.', t(u.what, u.grams ?? ''), u.kcal)}</div></div></div>)}</div>
      </section>
      <section className="card"><h2>{t('At a restaurant')}</h2><ul>{restaurantRules.map((r) => <li key={r}>{t(r)}</li>)}</ul></section>
      <section className="card"><h2>{t('With family')}</h2><ul>{familyRules.map((r) => <li key={r}>{t(r)}</li>)}</ul></section>
      <section className="card"><h2>{t('Your flexible meal')}</h2><ul>{flexibleMealRules.map((r) => <li key={r}>{t(r)}</li>)}</ul></section>
    </main>
  );
}

