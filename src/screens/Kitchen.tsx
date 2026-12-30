import { useMemo, useState } from 'react';
import { aisleNames, ingredientById, pantry, type Aisle, type IngredientId } from '../data/food/ingredients';
import { Check, Choice, copyText, Header, shareText, useToday } from '../components/ui';
import { Icon } from '../components/icons';
import { dayNames, longDate, shortDate, weekday } from '../logic/dates';
import { dayCookSheet, shoppingList, shoppingText, weekCookSheet, weekDates, type MenuDay } from '../logic/kitchen';
import { weekNumber, weekStart } from '../logic/program';
import { clampWeek, menuFor } from '../store/select';
import { saveSettings, setShopping, useApp } from '../store/store';
import { getLang, isRtl, languages, t, tIn } from '../i18n';
import { tx } from '../i18n/tx';

export function Kitchen() {
  const s = useApp();
  const today = useToday();
  const now = weekNumber(today, s.settings.startDate);
  // From Saturday, show next week, because that is when you shop for it
  const [week, setWeek] = useState(() => clampWeek(now === 0 ? 1 : weekday(today) >= 5 ? now + 1 : now));
  const [tab, setTab] = useState<'shop' | 'week' | 'day'>('shop');
  const [dayIndex, setDayIndex] = useState(() => (week === now ? weekday(today) : 0));
  const lang = s.settings.cookLang ?? (getLang() === 'ar' ? 'ar' : 'fr');
  const people = s.settings.people;
  const days: MenuDay[] = useMemo(() => weekDates(weekStart(week, s.settings.startDate)).map((date) => ({ date, meals: menuFor(s, date) })), [s, week]);
  const list = useMemo(() => shoppingList(days, people, lang), [days, people, lang]);
  const ticked = s.shopping[week] ?? [];
  const text = tab === 'shop' ? shoppingText(list, week, people, lang) : tab === 'week' ? weekCookSheet(days, week, lang) : dayCookSheet(days[dayIndex], lang);
  const title = tab === 'shop' ? tIn(lang, 'Shopping list, week {0}', week) : tIn(lang, 'Cook sheet, week {0}', week);

  return (
    <main className="screen with-bar">
      <Header back="/food" title={t('Shopping and cooking')} sub={t('Week {0}, {1} to {2}', week, shortDate(days[0].date), shortDate(days[6].date))} />
      <div className="row">
        <button className="btn grow" disabled={week === 1} onClick={() => setWeek(week - 1)}>{tx('Week {0}', week > 1 ? week - 1 : '')}</button>
        <button className="btn grow" disabled={week === 16} onClick={() => setWeek(week + 1)}>{tx('Week {0}', week < 16 ? week + 1 : '')}</button>
      </div>
      <Choice label={t('View')} value={tab} onChange={setTab} options={[['shop', t('Shopping')], ['week', t('Cook: week')], ['day', t('Cook: one day')]]} />
      <Choice label={t('Language of the list')} value={lang} onChange={(cookLang) => saveSettings({ cookLang })} options={languages} />

      {tab === 'shop' && (
        <>
          <div className="stack-s">
            <h3>{t('People at lunch and dinner')}</h3>
            <Choice label={t('People')} value={people} onChange={(n) => saveSettings({ people: n })} options={[1, 2, 3, 4, 5, 6].map((n) => [n, String(n)])} />
          </div>
          {(Object.keys(aisleNames) as Aisle[]).filter((a) => list[a].length > 0).map((a) => (
            <section key={a} className="card flush" lang={lang} dir={isRtl(lang) ? 'rtl' : 'ltr'} style={{ paddingTop: 14 }}>
              <h2>{tIn(lang, aisleNames[a][0])}</h2>
              <div className="divide">
                {list[a].map((i) => {
                  const on = ticked.includes(i.id);
                  const name = tIn(lang, ingredientById[i.id as IngredientId].name);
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
          <p className="small muted" lang={lang} dir={isRtl(lang) ? 'rtl' : 'ltr'}>{tIn(lang, 'Check the cupboard for')}: {tIn(lang, pantry[0])}</p>
        </>
      )}
      {tab === 'day' && <Choice label={t('Day')} value={dayIndex} onChange={setDayIndex} options={days.map((d, i) => [i, getLang() === 'ar' ? t(dayNames[weekday(d.date)]) : t(dayNames[weekday(d.date)]).slice(0, 3)])} />}
      {tab !== 'shop' && <section className="card" aria-label={tab === 'day' ? longDate(days[dayIndex].date) : t('Week {0}', week)}><pre className="sheet-text" lang={lang} dir={isRtl(lang) ? 'rtl' : 'ltr'}>{text.replace(/\*/g, '')}</pre></section>}
      <div className="action-bar">
        <div className="grid2" style={{ gridTemplateColumns: '1fr 2fr' }}>
          <button className="btn big" onClick={() => copyText(text)}>{t('Copy')}</button>
          <button className="btn primary big" onClick={() => shareText(title, text)}>{tx('{0} Share', <Icon name="share" />)}</button>
        </div>
      </div>
    </main>
  );
}
