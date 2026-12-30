// Backup file: everything the app stores, as one JSON file that only you keep.
import { t } from '../i18n';

export const BACKUP_VERSION = 1;

export interface BackupPhoto {
  id: string;
  date: string;
  view: string;
  /** data: URL */
  image: string;
}

export interface BackupData {
  kv: Record<string, unknown>;
  days: { date: string }[];
  sessions: { id: string; date: string }[];
  checkins: { week: number }[];
  photos: BackupPhoto[];
}

export interface Backup {
  app: 'fit16';
  version: number;
  exportedAt: string;
  data: BackupData;
}

export function makeBackup(data: BackupData, now = new Date()): Backup {
  return { app: 'fit16', version: BACKUP_VERSION, exportedAt: now.toISOString(), data };
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Reads a backup file and refuses anything that is not a complete Fit16 backup */
export function parseBackup(text: string): Backup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error(t('This file is not a Fit16 backup.'));
  }
  if (!isObject(raw) || raw.app !== 'fit16' || !isObject(raw.data)) throw new Error(t('This file is not a Fit16 backup.'));
  if (typeof raw.version !== 'number' || raw.version > BACKUP_VERSION) throw new Error(t('This backup comes from a newer version of the app. Update the app first.'));
  const d = raw.data;
  const list = (key: string, test: (x: Record<string, unknown>) => boolean) => {
    const v = d[key];
    if (!Array.isArray(v) || !v.every((x) => isObject(x) && test(x))) throw new Error(t('This backup file is damaged.'));
  };
  if (!isObject(d.kv)) throw new Error(t('This backup file is damaged.'));
  list('days', (x) => typeof x.date === 'string');
  list('sessions', (x) => typeof x.id === 'string' && typeof x.date === 'string');
  list('checkins', (x) => typeof x.week === 'number');
  list('photos', (x) => typeof x.id === 'string' && typeof x.image === 'string' && x.image.startsWith('data:image/'));
  return raw as unknown as Backup;
}
