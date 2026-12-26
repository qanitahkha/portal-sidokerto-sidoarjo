import { useEffect, useState } from 'react';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DEFAULT_HOURS = { open: '08:00', monThu: '15:30', fri: '14:00' };
let hours = DEFAULT_HOURS;

/** Dipanggil setiap data portal dimuat, agar lencana dan tabel ikut jam dari admin. */
export function setOfficeHours(next?: Partial<typeof DEFAULT_HOURS>) {
  hours = { open: next?.open || DEFAULT_HOURS.open, monThu: next?.monThu || DEFAULT_HOURS.monThu, fri: next?.fri || DEFAULT_HOURS.fri };
}

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const dot = (t: string) => t.replace(':', '.');

export function hoursText() {
  return { monThu: `${dot(hours.open)} – ${dot(hours.monThu)} WIB`, fri: `${dot(hours.open)} – ${dot(hours.fri)} WIB` };
}

function wibNow() {
  const d = new Date(Date.now() + 7 * 3600_000);
  return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

export function officeStatus() {
  const { day, min } = wibNow();
  const a = toMin(hours.monThu);
  const CLOSE = [0, a, a, a, a, toMin(hours.fri), 0];
  const OPEN = toMin(hours.open);
  const open = CLOSE[day] > 0 && min >= OPEN && min < CLOSE[day];
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
  let detail = '';
  if (open) detail = `tutup pukul ${hhmm(CLOSE[day])} WIB`;
  else if (CLOSE[day] > 0 && min < OPEN) detail = `buka hari ini pukul ${dot(hours.open)} WIB`;
  else {
    let n = (day + 1) % 7;
    while (!CLOSE[n]) n = (n + 1) % 7;
    detail = `buka ${DAYS[n]} pukul ${dot(hours.open)} WIB`;
  }
  return { open, detail, day };
}

export function OfficeStatusBadge({ className = '' }: { className?: string }) {
  const [s, setS] = useState(officeStatus);
  useEffect(() => {
    const id = window.setInterval(() => setS(officeStatus()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={`inline-flex items-center gap-2 rounded-full bg-white border border-stone-300 px-3.5 py-1.5 text-sm text-stone-800 ${className}`}>
      <span className={`w-2.5 h-2.5 rounded-full ${s.open ? 'bg-emerald-500 pulse-dot' : 'bg-red-500'}`} />
      <span>
        <strong>Kantor desa {s.open ? 'buka' : 'tutup'}</strong>, {s.detail}
      </span>
    </span>
  );
}

export function HoursTable() {
  const today = officeStatus().day;
  const rows = [
    { label: 'Senin – Kamis', time: hoursText().monThu, days: [1, 2, 3, 4] },
    { label: 'Jumat', time: hoursText().fri, days: [5] },
    { label: 'Sabtu – Minggu', time: 'Libur', days: [6, 0] },
  ];
  return (
    <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 overflow-hidden text-sm">
      {rows.map((r) => {
        const on = r.days.includes(today);
        return (
          <li key={r.label} className={`flex justify-between gap-3 px-3.5 py-2.5 ${on ? 'bg-[#EDF3EF] font-semibold' : 'bg-white'}`}>
            <span>{r.label}{on && <span className="ml-2 text-xs text-[#1B3B2B]">hari ini</span>}</span>
            <span className="tabular-nums">{r.time}</span>
          </li>
        );
      })}
    </ul>
  );
}
