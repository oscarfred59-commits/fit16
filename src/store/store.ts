// All app data lives in memory while the app is open, and every change is written to IndexedDB on the phone.
import { useSyncExternalStore } from 'react';
import { PROGRAM_START } from '../data/program';
import { t } from '../i18n';
import { makeBackup, parseBackup, type Backup, type BackupPhoto } from '../logic/backup';
import { db, storeNames } from './db';
import type { ActiveSession, AppState, CheckIn, DayLog, PainFlag, Photo, Profile, SessionLog, Settings } from './types';

export const defaultSettings: Settings = {
  theme: 'dark',
  startDate: PROGRAM_START,
  activityFactor: 1.5,
  deficit: 750,
  includeSnack: true,
  supplements: [],
  ramadan: { on: false, start: '2027-02-08', end: '2027-03-09', when: 'before', iftar: '18:15' },
  people: 1,
  sound: true,
};

const empty: AppState = {
  ready: false, profile: null, settings: defaultSettings, days: {}, sessions: [], checkins: [], active: null, pain: [], shopping: {},
};

let state: AppState = empty;
const listeners = new Set<() => void>();

function set(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export const getState = () => state;

export function useApp(): AppState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, getState);
}

type SaveListener = (message: string) => void;
let onSaveError: SaveListener = () => {};
export const setSaveErrorHandler = (f: SaveListener) => { onSaveError = f; };

function save(work: () => Promise<unknown>) {
  work().catch((e: unknown) => {
    console.error(e);
    onSaveError(t('Could not save on this phone. Free some storage, then export a backup in Settings.'));
  });
}

const saveKv = (key: string, value: unknown) => save(async () => (await db()).put('kv', value, key));

export async function load(): Promise<void> {
  const d = await db();
  const [profile, settings, active, pain, shopping, days, sessions, checkins] = await Promise.all([
    d.get('kv', 'profile'), d.get('kv', 'settings'), d.get('kv', 'active'), d.get('kv', 'pain'), d.get('kv', 'shopping'),
    d.getAll('days'), d.getAll('sessions'), d.getAll('checkins'),
  ]);
  const saved = (settings ?? {}) as Partial<Settings>;
  set({
    ready: true,
    profile: (profile as Profile | undefined) ?? null,
    settings: { ...defaultSettings, ...saved, ramadan: { ...defaultSettings.ramadan, ...saved.ramadan } },
    active: (active as ActiveSession | undefined) ?? null,
    pain: (pain as PainFlag[] | undefined) ?? [],
    shopping: (shopping as Record<string, string[]> | undefined) ?? {},
    days: Object.fromEntries(days.map((x) => [x.date, x])),
    sessions: sessions.sort((a, b) => a.startedAt - b.startedAt),
    checkins: checkins.sort((a, b) => a.week - b.week),
  });
}

export function saveProfile(profile: Profile) {
  set({ profile });
  saveKv('profile', profile);
}

export function saveSettings(patch: Partial<Settings>) {
  const settings = { ...state.settings, ...patch };
  set({ settings });
  saveKv('settings', settings);
}

export function updateDay(date: string, patch: Partial<DayLog> | ((d: DayLog) => Partial<DayLog>)) {
  const old = state.days[date] ?? { date };
  const day = { ...old, ...(typeof patch === 'function' ? patch(old) : patch), date };
  set({ days: { ...state.days, [date]: day } });
  save(async () => (await db()).put('days', day));
}

export function setActive(active: ActiveSession | null) {
  set({ active });
  if (active) saveKv('active', active);
  else save(async () => (await db()).delete('kv', 'active'));
}

export function patchActive(patch: Partial<ActiveSession>) {
  if (state.active) setActive({ ...state.active, ...patch });
}

export function saveSession(log: SessionLog) {
  set({ sessions: [...state.sessions.filter((s) => s.id !== log.id), log].sort((a, b) => a.startedAt - b.startedAt) });
  save(async () => (await db()).put('sessions', log));
}

export function deleteSession(id: string) {
  set({ sessions: state.sessions.filter((s) => s.id !== id) });
  save(async () => (await db()).delete('sessions', id));
}

export function saveCheckIn(c: CheckIn) {
  set({ checkins: [...state.checkins.filter((x) => x.week !== c.week), c].sort((a, b) => a.week - b.week) });
  save(async () => (await db()).put('checkins', c));
}

export function setPain(pain: PainFlag[]) {
  set({ pain });
  saveKv('pain', pain);
}

export function setShopping(week: number, ids: string[]) {
  const shopping = { ...state.shopping, [week]: ids };
  set({ shopping });
  saveKv('shopping', shopping);
}

// ---------- Photos stay in IndexedDB and are loaded only when shown ----------

export const loadPhotos = async (): Promise<Photo[]> => (await (await db()).getAll('photos')).sort((a, b) => a.date.localeCompare(b.date));
export const addPhoto = async (p: Photo) => { await (await db()).put('photos', p); };
export const removePhoto = async (id: string) => { await (await db()).delete('photos', id); };

// ---------- Backup ----------

async function toDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `data:${blob.type || 'image/jpeg'};base64,${btoa(text)}`;
}

function fromDataUrl(url: string): Blob {
  const [head, body] = url.split(',');
  const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  return new Blob([bytes], { type: head.slice(5).split(';')[0] });
}

export async function exportBackup(): Promise<Backup> {
  const photos: BackupPhoto[] = [];
  for (const p of await loadPhotos()) photos.push({ id: p.id, date: p.date, view: p.view, image: await toDataUrl(p.blob) });
  const { profile, settings, active, pain, shopping, days, sessions, checkins } = state;
  return makeBackup({ kv: { profile, settings, active, pain, shopping }, days: Object.values(days), sessions, checkins, photos });
}

/** Replaces everything on this phone with the backup. Either all of it is written, or nothing. */
export async function importBackup(text: string): Promise<void> {
  const { data } = parseBackup(text);
  const photos = data.photos.map((p) => ({ id: p.id, date: p.date, view: p.view as Photo['view'], blob: fromDataUrl(p.image) }));
  const d = await db();
  const tx = d.transaction(storeNames, 'readwrite');
  await Promise.all(storeNames.map((s) => tx.objectStore(s).clear()));
  for (const [k, v] of Object.entries(data.kv)) if (v !== null && v !== undefined) void tx.objectStore('kv').put(v, k);
  for (const x of data.days) void tx.objectStore('days').put(x as DayLog);
  for (const x of data.sessions) void tx.objectStore('sessions').put(x as SessionLog);
  for (const x of data.checkins) void tx.objectStore('checkins').put(x as CheckIn);
  for (const x of photos) void tx.objectStore('photos').put(x);
  await tx.done;
  await load();
}

export async function eraseEverything(): Promise<void> {
  const d = await db();
  const tx = d.transaction(storeNames, 'readwrite');
  await Promise.all(storeNames.map((s) => tx.objectStore(s).clear()));
  await tx.done;
  set({ ...empty, ready: true });
}
