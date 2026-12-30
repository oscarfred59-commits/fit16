import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { CheckIn, DayLog, Photo, SessionLog } from './types';

interface Schema extends DBSchema {
  kv: { key: string; value: unknown };
  days: { key: string; value: DayLog };
  sessions: { key: string; value: SessionLog };
  checkins: { key: number; value: CheckIn };
  photos: { key: string; value: Photo };
}

let connection: Promise<IDBPDatabase<Schema>> | null = null;

export function db(): Promise<IDBPDatabase<Schema>> {
  connection ??= openDB<Schema>('fit16', 1, {
    upgrade(d) {
      d.createObjectStore('kv');
      d.createObjectStore('days', { keyPath: 'date' });
      d.createObjectStore('sessions', { keyPath: 'id' });
      d.createObjectStore('checkins', { keyPath: 'week' });
      d.createObjectStore('photos', { keyPath: 'id' });
    },
  });
  return connection;
}

export const storeNames = ['kv', 'days', 'sessions', 'checkins', 'photos'] as const;
