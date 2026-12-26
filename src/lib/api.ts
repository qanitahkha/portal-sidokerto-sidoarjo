import { answerFromData } from './assistant';
import { accessToken, dbConfig, hasSession, readRow, signIn, signOut, uploadImage, writeRow } from './db';
import { setOfficeHours } from '../components/OfficeStatus';
import staticDb from '../data/sidokerto-db.json';
import type {
  AnnouncementItem,
  GalleryItem,
  HeritageContent,
  PortalPublicData,
  TerritoryStats,
  VillageOfficial,
  VillageProfile,
} from '../types';

const CACHE_KEY = 'sidokerto_portal_cache';

function bundled(): PortalPublicData {
  const db = staticDb as unknown as PortalPublicData;
  const { profile, stats, officials, heritage, announcements } = db;
  return structuredClone({ profile, stats, officials, heritage, announcements });
}

/** Data terbaru dari database; bila gagal, pakai salinan terakhir di perangkat, lalu data bawaan. */
export async function fetchPortalData(): Promise<PortalPublicData> {
  const data = await loadData();
  setOfficeHours(data.profile.hours);
  return data;
}

async function loadData(): Promise<PortalPublicData> {
  if (!dbConfig()) return bundled();
  try {
    const row = await readRow<PortalPublicData>();
    if (!row?.data?.profile) return bundled();
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(row.data));
    } catch {
      // penyimpanan penuh atau diblokir
    }
    return row.data;
  } catch (err) {
    // Admin tidak boleh mengedit data lama, supaya data terbaru tidak tertimpa.
    if (window.location.hash === '#admin') throw err;
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) return JSON.parse(cached) as PortalPublicData;
    } catch {
      // abaikan
    }
    return bundled();
  }
}

export async function askAiAssistant(
  question: string,
  _history: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<{ answer: string }> {
  return { answer: answerFromData(question, await fetchPortalData()) };
}

export async function adminLogin(username: string, password: string): Promise<{ token: string; username: string }> {
  return { token: await signIn(username, password), username };
}

export async function verifyAdminToken(_token: string): Promise<boolean> {
  return hasSession();
}

export async function adminLogout(_token: string): Promise<void> {
  await signOut();
}

/** Ganti setiap foto berbentuk data URL dengan alamat file di penyimpanan. */
async function uploadPhotos(value: unknown): Promise<unknown> {
  if (typeof value === 'string') return value.startsWith('data:image/') ? uploadImage(value) : value;
  if (Array.isArray(value)) return Promise.all(value.map(uploadPhotos));
  if (value && typeof value === 'object') {
    const entries = await Promise.all(
      Object.entries(value).map(async ([k, v]) => [k, await uploadPhotos(v)] as const),
    );
    return Object.fromEntries(entries);
  }
  return value;
}

/** Baca data terbaru, ubah, simpan. Diulang bila ada admin lain yang menyimpan bersamaan. */
async function mutate(change: (db: PortalPublicData) => void): Promise<PortalPublicData> {
  await accessToken();
  for (let attempt = 0; attempt < 3; attempt++) {
    const row = await readRow<PortalPublicData>();
    if (!row) throw new Error('Tabel database kosong. Jalankan supabase/setup.sql.');
    const next = row.data?.profile ? row.data : bundled();
    change(next);
    const saved = (await uploadPhotos(next)) as PortalPublicData;
    if (await writeRow(saved, row.updated_at)) return saved;
  }
  throw new Error('Data sedang diubah pengelola lain. Coba simpan lagi.');
}

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
const todayLabel = () =>
  new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });

function patchById<T extends { id: string }>(list: T[], id: string, patch: Partial<T>) {
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) throw new Error('Data sudah tidak ada. Muat ulang halaman.');
  list[i] = { ...list[i], ...patch, id };
}

export async function adminUpdateProfile(_t: string, patch: Partial<VillageProfile>) {
  return (await mutate((db) => {
    db.profile = { ...db.profile, ...patch, updatedAt: today() };
  })).profile;
}

export async function adminUpdateStats(_t: string, patch: Partial<TerritoryStats>) {
  return (await mutate((db) => {
    db.stats = { ...db.stats, ...patch, lastValidatedAt: todayLabel() };
  })).stats;
}

export async function adminAddOfficial(_t: string, payload: Omit<VillageOfficial, 'id'>) {
  const item = { ...payload, id: newId('off') };
  await mutate((db) => {
    db.officials = [...db.officials, item].sort((a, b) => a.rankOrder - b.rankOrder);
  });
  return item;
}

export async function adminUpdateOfficial(_t: string, id: string, patch: Partial<VillageOfficial>) {
  const db = await mutate((d) => {
    patchById(d.officials, id, patch);
    d.officials.sort((a, b) => a.rankOrder - b.rankOrder);
  });
  return db.officials.find((o) => o.id === id)!;
}

export async function adminDeleteOfficial(_t: string, id: string) {
  await mutate((db) => {
    db.officials = db.officials.filter((o) => o.id !== id);
  });
}

export async function adminUpdateHeritage(_t: string, patch: Partial<HeritageContent>) {
  return (await mutate((db) => {
    // galeri dikelola terpisah agar tidak tertimpa
    db.heritage = { ...db.heritage, ...patch, gallery: db.heritage.gallery, updatedAt: today() };
  })).heritage;
}

export async function adminAddGallery(_t: string, payload: Omit<GalleryItem, 'id' | 'accessionCode'>) {
  const id = newId('gal');
  const db = await mutate((d) => {
    d.heritage.gallery = [{ ...payload, id, accessionCode: id.toUpperCase() }, ...d.heritage.gallery];
  });
  return db.heritage.gallery.find((g) => g.id === id)!;
}

export async function adminUpdateGallery(_t: string, id: string, patch: Partial<GalleryItem>) {
  const db = await mutate((d) => patchById(d.heritage.gallery, id, patch));
  return db.heritage.gallery.find((g) => g.id === id)!;
}

export async function adminDeleteGallery(_t: string, id: string) {
  await mutate((db) => {
    db.heritage.gallery = db.heritage.gallery.filter((g) => g.id !== id);
  });
}

export async function adminAddAnnouncement(_t: string, payload: Omit<AnnouncementItem, 'id' | 'publishedDate'>) {
  const item = { ...payload, id: newId('ann'), publishedDate: today() };
  await mutate((db) => {
    db.announcements = [item, ...db.announcements];
  });
  return item;
}

export async function adminUpdateAnnouncement(_t: string, id: string, patch: Partial<AnnouncementItem>) {
  const db = await mutate((d) => patchById(d.announcements, id, patch));
  return db.announcements.find((a) => a.id === id)!;
}

export async function adminDeleteAnnouncement(_t: string, id: string) {
  await mutate((db) => {
    db.announcements = db.announcements.filter((a) => a.id !== id);
  });
}
