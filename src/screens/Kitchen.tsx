import { useMemo, useState } from 'react';
import { aisleNames, ingredientById, pantry, type Aisle, type IngredientId } from '../data/food/ingredients';
import { Check, Choice, copyText, Header, shareText, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { dayNames, longDate, shortDate, weekday } from '../logic/dates';
import { dayCookSheet, shoppingList, shoppingText, weekCookSheet, weekDates, type MenuDay } from '../logic/kitchen';
import { weekNumber, weekStart } from '../logic/program';
import { clampWeek, menuFor } from '../store/select';
import { saveSettings, setShopping, useApp } from '../store/store';

export function Kitchen() {
  const s = useApp();
  const today = useToday();
  const now = weekNumber(today, s.settings.startDate);
  // From Saturday, show next week, because that is when you shop for it
  const [week, setWeek] = useState(() => clampWeek(now === 0 ? 1 : weekday(today) >= 5 ? now + 1 : now));
  const [tab, setTab] = useState<'shop' | 'week' | 'day'>('shop');
  const [dayIndex, setDayIndex] = useState(() => (week === now ? weekday(today) : 0));
  const lang = s.settings.cookLang;
  const people = s.settings.people;
  const days: MenuDay[] = useMemo(() => weekDates(weekStart(week, s.settings.startDate)).map((date) => ({ date, meals: menuFor(s, date) })), [s, week]);
  const list = useMemo(() => shoppingList(days, people, lang), [days, people, lang]);
  const ticked = s.shopping[week] ?? [];
  const text = tab === 'shop' ? shoppingText(list, week, people, lang) : tab === 'week' ? weekCookSheet(days, week, lang) : dayCookSheet(days[dayIndex], lang);
  const title = tab === 'shop' ? `Shopping list week ${week}` : `Cook sheet week ${week}`;

  return (
    <main className="screen with-bar">
      <Header back="/food" title="Shopping and cooking" sub={`Week ${week}, ${shortDate(days[0].date)} to ${shortDate(days[6].date)}`} />
      <div className="row">
        <button className="btn grow" disabled={week === 1} onClick={() => setWeek(week - 1)}>Week {week > 1 ? week - 1 : ''}</button>
        <button className="btn grow" disabled={week === 16} onClick={() => setWeek(week + 1)}>Week {week < 16 ? week + 1 : ''}</button>
      </div>
      <Choice label="View" value={tab} onChange={setTab} options={[['shop', 'Shopping'], ['week', 'Cook: week'], ['day', 'Cook: one day']]} />
      <Choice label="Language" value={lang} onChange={(cookLang) => saveSettings({ cookLang })} options={[['fr', 'Français'], ['en', 'English']]} />

      {tab === 'shop' && (
        <>
          <div className="stack-s">
            <h3>People at lunch and dinner</h3>
            <Choice label="People" value={people} onChange={(n) => saveSettings({ people: n })} options={[1, 2, 3, 4, 5, 6].map((n) => [n, String(n)])} />
          </div>
          {(Object.keys(aisleNames) as Aisle[]).filter((a) => list[a].length > 0).map((a) => (
            <section key={a} className="card flush" style={{ paddingTop: 14 }}>
              <h2>{aisleNames[a][lang === 'fr' ? 1 : 0]}</h2>
              <div className="divide">
                {list[a].map((i) => {
                  const on = ticked.includes(i.id);
                  const name = ingredientById[i.id as IngredientId][lang === 'fr' ? 'fr' : 'name'];
                  return (
                    <div key={i.id} className="item" style={{ padding: '8px 0' }}>
                      <Check checked={on} label={name} onChange={(v) => setShopping(week, v ? [...ticked, i.id] : ticked.filter((x) => x !== i.id))} />
                      <span className={`grow${on ? ' muted' : ''}`}>{name}</span><b className="num">{i.text}</b>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
          <p className="small muted">{lang === 'fr' ? 'À vérifier dans le placard' : 'Check the cupboard for'}: {pantry[lang === 'fr' ? 1 : 0]}</p>
        </>
      )}
      {tab === 'day' && <Choice label="Day" value={dayIndex} onChange={setDayIndex} options={days.map((d, i) => [i, dayNames[weekday(d.date)].slice(0, 3)])} />}
      {tab !== 'shop' && <section className="card" aria-label={tab === 'day' ? longDate(days[dayIndex].date) : `Week ${week}`}><pre className="sheet-text">{text.replace(/\*/g, '')}</pre></section>}
      <div className="action-bar">
        <div className="grid2" style={{ gridTemplateColumns: '1fr 2fr' }}>
          <button className="btn big" onClick={() => copyText(text)}>Copy</button>
          <button className="btn primary big" onClick={() => shareText(title, text)}><Icon name="share" /> Share</button>
        </div>
      </div>
    </main>
  );
}
