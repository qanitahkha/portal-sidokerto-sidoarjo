/** Akses Supabase lewat REST (tanpa library tambahan). Keamanan dijaga RLS di supabase/setup.sql. */
declare global {
  interface Window {
    SIDOKERTO_CONFIG?: { supabaseUrl?: string; supabaseKey?: string };
  }
}

const SESSION_KEY = 'sidokerto_admin_session';

interface Session {
  access: string;
  refresh: string;
  expiresAt: number;
}

export function dbConfig() {
  const c = window.SIDOKERTO_CONFIG;
  const url = (c?.supabaseUrl ?? '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  const key = (c?.supabaseKey ?? '').trim();
  if (!url || !key || key.startsWith('sb_secret_')) return null;
  return { url, key };
}

async function request(path: string, init: RequestInit = {}, token?: string): Promise<Response> {
  const cfg = dbConfig();
  if (!cfg) throw new Error('Database belum dihubungkan. Isi berkas config.js (lihat PANDUAN.md).');
  const headers = new Headers(init.headers);
  headers.set('apikey', cfg.key);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 30000);
  try {
    return await fetch(cfg.url + path, { ...init, headers, signal: ctrl.signal, cache: 'no-store' });
  } catch {
    throw new Error('Tidak bisa terhubung ke database. Periksa koneksi internet.');
  } finally {
    window.clearTimeout(timer);
  }
}

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

async function startSession(grant: 'password' | 'refresh_token', body: object): Promise<Session | null> {
  const res = await request(`/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) return null;
  const j = await res.json();
  const s: Session = { access: j.access_token, refresh: j.refresh_token, expiresAt: Date.now() + j.expires_in * 1000 };
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  return s;
}

/** Token aktif; diperbarui otomatis bila hampir kedaluwarsa. */
export async function accessToken(): Promise<string> {
  let s = readSession();
  if (s && s.expiresAt - Date.now() < 60_000) s = await startSession('refresh_token', { refresh_token: s.refresh });
  if (!s) throw new Error('Sesi berakhir. Silakan keluar lalu masuk lagi.');
  return s.access;
}

async function isAdmin(token: string): Promise<boolean> {
  const res = await request('/rest/v1/admins?select=user_id', {}, token);
  return res.ok && ((await res.json()) as unknown[]).length > 0;
}

export async function signIn(email: string, password: string): Promise<string> {
  const s = await startSession('password', { email, password });
  if (!s) throw new Error('Email atau kata sandi salah.');
  if (!(await isAdmin(s.access))) {
    await signOut();
    throw new Error('Akun ini belum terdaftar sebagai admin.');
  }
  return s.access;
}

export async function hasSession(): Promise<boolean> {
  try {
    return await isAdmin(await accessToken());
  } catch {
    return false;
  }
}

export async function signOut(): Promise<void> {
  const s = readSession();
  localStorage.removeItem(SESSION_KEY);
  if (s) await request('/auth/v1/logout?scope=local', { method: 'POST' }, s.access).catch(() => undefined);
}

export interface Row<T> {
  data: T;
  updated_at: string;
}

export async function readRow<T>(): Promise<Row<T> | null> {
  const res = await request('/rest/v1/portal?id=eq.1&select=data,updated_at');
  if (!res.ok) throw new Error('Database tidak bisa dibaca.');
  return ((await res.json()) as Row<T>[])[0] ?? null;
}

/** Simpan hanya bila belum diubah orang lain sejak dibaca. */
export async function writeRow<T>(data: T, previous: string): Promise<boolean> {
  const res = await request(
    `/rest/v1/portal?id=eq.1&updated_at=eq.${encodeURIComponent(previous)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ data }),
    },
    await accessToken(),
  );
  if (!res.ok) throw new Error('Gagal menyimpan. Pastikan akun ini terdaftar sebagai admin.');
  return ((await res.json()) as unknown[]).length === 1;
}

export async function uploadImage(dataUrl: string): Promise<string> {
  const [head, b64] = dataUrl.split(',');
  const type = head.slice(5, head.indexOf(';'));
  const ext: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  if (!ext[type]) throw new Error('Format foto harus JPG, PNG, atau WebP.');
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext[type]}`;
  const res = await request(
    `/storage/v1/object/foto/${name}`,
    { method: 'POST', headers: { 'Content-Type': type }, body: bytes },
    await accessToken(),
  );
  if (!res.ok) throw new Error('Gagal mengunggah foto (maksimal 8 MB).');
  return `${dbConfig()!.url}/storage/v1/object/public/foto/${name}`;
}
