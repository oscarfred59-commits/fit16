// Calendar file with one event per training day. Times are "floating", so they follow the phone's clock.
import { t } from '../i18n';
import { PROGRAM_WEEKS } from '../data/program';
import { addDays, daysBetween } from './dates';
import { clock, getSession, isRamadan, trainingTime, weekInfo, type RamadanSettings } from './program';

const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

/** Calendar files allow at most 75 bytes per line */
function fold(line: string): string {
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = new TextEncoder().encode(ch).length;
    if (bytes + size > 74) {
      out.push(current);
      current = ' ';
      bytes = 1;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join('\r\n');
}

const stamp = (date: string, time: string) => `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;

export interface IcsOptions {
  start: string;
  ramadan: RamadanSettings;
  /** Leave out days before this date */
  from?: string;
}

export function buildCalendar({ start, ramadan, from }: IcsOptions): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fit16//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Fit16'];
  for (let i = 0; i < PROGRAM_WEEKS * 7; i += 1) {
    const date = addDays(start, i);
    if (from && daysBetween(from, date) < 0) continue;
    const week = Math.floor(i / 7) + 1;
    const fasting = isRamadan(date, ramadan);
    const s = getSession(week, i % 7, fasting ? (ramadan.when === 'before' ? 'ramadan-before' : 'ramadan-after') : 'full');
    const training = trainingTime(date, ramadan);
    const reminder = clock(training, -30);
    const details = [
      `${t(s.focus)}. ${t('About {0} minutes.', s.minutes)}`,
      fasting ? t('Ramadan session: less volume.') : t('Eat your small snack and drink water now.'),
      weekInfo(week).lighter ? t('Lighter week.') : '',
      i % 7 === 6 ? t('Do your Sunday check-in in the app.') : '',
    ].filter(Boolean).join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:fit16-${date}@fit16.app`,
      `DTSTAMP:${stamp(start, '00:00')}Z`,
      `DTSTART:${stamp(date, reminder)}`,
      `DTEND:${stamp(date, clock(training, Math.min(90, s.minutes)))}`,
      `SUMMARY:${escape(t('{0} at {1} (week {2})', t(s.name), training, week))}`,
      `DESCRIPTION:${escape(details)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(t('Get ready: {0} at {1}', t(s.name), training))}`, 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return `${lines.map(fold).join('\r\n')}\r\n`;
}
