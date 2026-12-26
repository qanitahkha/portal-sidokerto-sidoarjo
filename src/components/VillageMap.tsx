import { useState } from 'react';
import type { DusunItem } from '../types';

const OUTLINE =
  '138.2,30 142.5,34.4 203.3,59.8 203.9,59.8 200.2,80.3 217.5,84.6 254.7,94.5 254.1,108.2 264.7,122.4 273.3,137.3 272.7,160.9 267.1,177.6 258.5,183.2 246.7,196.8 242.3,210.5 225,205.5 213.8,226.6 185.9,217.9 138.2,195.6 149.3,175.7 142.5,160.9 142.5,143.5 108.4,125.5 78.7,121.8 93.5,69.1 105.9,72.2 117.7,52.4 127,35.6';

export const DUSUN_STYLE: Record<string, { fill: string; stroke: string }> = {
  'dusun-sono': { fill: '#F6A04D', stroke: '#B45F12' },
  'dusun-klanggri': { fill: '#6FBF73', stroke: '#2F7D3C' },
  'dusun-tlogo': { fill: '#6BA8F0', stroke: '#2563B8' },
};

const AREAS = [
  { id: 'dusun-sono', x: 182, y: 20, w: 118, h: 215, lx: 232, ly: 200, label: 'Sono' },
  { id: 'dusun-klanggri', x: 60, y: 20, w: 122, h: 110, lx: 130, ly: 92, label: 'Klanggri' },
  { id: 'dusun-tlogo', x: 60, y: 130, w: 122, h: 105, lx: 163, ly: 172, label: 'Tlogo' },
];

type Kind = 'Desa' | 'Pasar' | 'SD' | 'TPS' | 'Religi' | 'Museum';

const KIND: Record<Kind, string> = {
  Desa: '#1B3B2B', Pasar: '#B91C5C', SD: '#1D4ED8', TPS: '#57534E', Religi: '#8C4A27', Museum: '#6B3FA0',
};

/** Posisi bersifat perkiraan (skema), tautan membuka lokasi asli di Google Maps. */
const PLACES: Array<{ n: number; kind: Kind; name: string; note: string; x: number; y: number; q: string }> = [
  { n: 1, kind: 'Desa', name: 'Balai Desa Sidokerto', note: 'Jl. Sono Indah No. 17', x: 206, y: 147, q: 'Balai Desa Sidokerto Buduran Sidoarjo' },
  { n: 2, kind: 'Religi', name: 'Makam Aulia Sono', note: 'Dusun Sono, terbuka untuk peziarah', x: 212, y: 103, q: 'Makam Aulia Sono Sidokerto Buduran' },
  { n: 3, kind: 'SD', name: 'SD Negeri Sidokerto', note: 'Jl. Kesatrian No. 21', x: 196, y: 128, q: 'SD Negeri Sidokerto Buduran' },
  { n: 4, kind: 'SD', name: 'SD Islam Tarbiyatul Ummah', note: 'Jl. Sono Indah Utara III', x: 152, y: 66, q: 'SD Islam Tarbiyatul Ummah Sidokerto Buduran' },
  { n: 5, kind: 'Pasar', name: 'Pasar Sono', note: 'Jl. Kesatrian No. 26', x: 191, y: 145, q: 'Pasar Sono Sidokerto Jl. Kesatrian Buduran' },
  { n: 6, kind: 'Pasar', name: 'Pasar Baru Sono', note: 'Jl. Sono Indah Utara II, Klanggri', x: 166, y: 120, q: 'Pasar Baru Sono Sidokerto Buduran' },
  { n: 7, kind: 'TPS', name: 'TPST Sidokerto', note: 'Pengelolaan sampah desa', x: 190, y: 188, q: 'TPST Sidokerto Sono Buduran' },
  { n: 8, kind: 'Museum', name: 'Museum Mpu Tantular', note: 'Jl. Raya Buduran, kawasan perbatasan timur', x: 265, y: 176, q: 'Museum Mpu Tantular Sidoarjo' },
];

const FILTERS: Array<'Semua' | Kind> = ['Semua', 'Desa', 'SD', 'Pasar', 'TPS', 'Religi', 'Museum'];
const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const ROUTE = 'https://www.google.com/maps/dir/?api=1&destination=Balai+Desa+Sidokerto+Buduran+Sidoarjo';

export function VillageMap({ dusun, selected, onSelect }: { dusun: DusunItem[]; selected: string; onSelect: (id: string) => void }) {
  const [filter, setFilter] = useState<'Semua' | Kind>('Semua');
  const [mode, setMode] = useState<'skema' | 'google'>('skema');
  const [active, setActive] = useState<number | null>(null);
  const visible = PLACES.filter((p) => filter === 'Semua' || p.kind === filter);
  const current = PLACES.find((p) => p.n === active);
  const chip = (on: boolean) =>
    `min-h-11 px-4 rounded-full border text-sm font-semibold cursor-pointer transition-colors ${on ? 'bg-[#1B3B2B] border-[#1B3B2B] text-white' : 'bg-white border-stone-300 text-stone-700 hover:border-[#1B3B2B]'}`;

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Jenis peta">
        <button type="button" className={chip(mode === 'skema')} aria-pressed={mode === 'skema'} onClick={() => setMode('skema')}>Peta warna dusun</button>
        <button type="button" className={chip(mode === 'google')} aria-pressed={mode === 'google'} onClick={() => setMode('google')}>Google Maps</button>
      </div>

      {mode === 'google' ? (
        <iframe
          title="Google Maps Desa Sidokerto, Buduran"
          src={`https://maps.google.com/maps?q=${encodeURIComponent('Desa Sidokerto, Buduran, Sidoarjo')}&z=14&output=embed`}
          className="w-full h-[440px] rounded-xl border border-stone-200"
          loading="lazy"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8">
            <svg viewBox="20 10 320 232" className="w-full h-auto rounded-xl bg-[#F4F6F3]" role="group" aria-label="Skema peta tiga dusun Desa Sidokerto">
              <defs><clipPath id="desa"><polygon points={OUTLINE} /></clipPath></defs>
              <line x1="296" y1="14" x2="296" y2="238" stroke="#D3DAD5" strokeWidth="8" />
              <text x="309" y="70" transform="rotate(90 309,70)" fontSize="7" fill="#57534E">Jl. Raya Buduran</text>
              <g clipPath="url(#desa)">
                {AREAS.map((a) => (
                  <rect
                    key={a.id} x={a.x} y={a.y} width={a.w} height={a.h}
                    fill={DUSUN_STYLE[a.id].fill} fillOpacity={selected === a.id ? 0.75 : 0.3}
                    className="cursor-pointer transition-all duration-300"
                    onClick={() => onSelect(a.id)}
                    role="button" tabIndex={0} aria-label={`Pilih Dusun ${a.label}`} aria-pressed={selected === a.id}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(a.id))}
                  />
                ))}
                <line x1="182" y1="20" x2="182" y2="235" stroke="#1B3B2B" strokeWidth="2.4" />
                <line x1="60" y1="130" x2="182" y2="130" stroke="#1B3B2B" strokeWidth="2.4" />
              </g>
              <polygon points={OUTLINE} fill="none" stroke="#C5221F" strokeWidth="1.8" strokeDasharray="4 3" />
              {AREAS.map((a) => (
                <text key={a.id} x={a.lx} y={a.ly} textAnchor="middle" fontSize="11" fontWeight="800" fill="#181A18" className="pointer-events-none">{a.label}</text>
              ))}
              <g className="pointer-events-none">
                <path d="M26 126 H44 M40 122 L45 126 L40 130" fill="none" stroke="#57534E" strokeWidth="1.4" strokeLinecap="round" />
                <text x="26" y="139" fontSize="7" fill="#57534E">Barat</text>
              </g>
              <g transform="translate(40 34)">
                <circle r="11" fill="#fff" stroke="#A8B0AA" />
                <path d="M0,-8 L3.5,3 L0,1 L-3.5,3 Z" fill="#C5221F" />
                <text y="9" textAnchor="middle" fontSize="6.5" fontWeight="800">U</text>
              </g>
              {visible.map((p) => (
                <g key={p.n} transform={`translate(${p.x} ${p.y})`} className="cursor-pointer" onClick={() => setActive(p.n)} role="button" tabIndex={0} aria-label={p.name}
                  onKeyDown={(e) => e.key === 'Enter' && setActive(p.n)}>
                  <circle r={active === p.n ? 9.5 : 7} fill={KIND[p.kind]} stroke="#fff" strokeWidth="1.6" />
                  <text y="2.8" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">{p.n}</text>
                </g>
              ))}
            </svg>
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-3 text-sm text-stone-700">
              {dusun.map((d) => (
                <button key={d.id} type="button" onClick={() => onSelect(d.id)} className="inline-flex items-center gap-2 min-h-9 cursor-pointer">
                  <span className="w-4 h-4 rounded" style={{ background: DUSUN_STYLE[d.id]?.fill }} />
                  <span className={selected === d.id ? 'font-bold underline underline-offset-4' : ''}>{d.name}</span>
                </button>
              ))}
              <span className="inline-flex items-center gap-2"><span className="w-5 border-t-[3px] border-[#1B3B2B]" />Batas dusun</span>
              <span className="inline-flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-[#C5221F]" />Batas desa</span>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tampilkan lokasi">
              {FILTERS.map((f) => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setActive(null); }}
                  className={`px-3 py-2 rounded-full text-xs font-semibold border cursor-pointer ${filter === f ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]' : 'bg-white border-stone-300 text-stone-700'}`}>
                  {f}
                </button>
              ))}
            </div>
            <ul className="space-y-1.5 max-h-72 overflow-y-auto">
              {visible.map((p) => (
                <li key={p.n}>
                  <button type="button" onClick={() => setActive(p.n)}
                    className={`w-full text-left flex gap-3 items-start rounded-lg border p-2.5 cursor-pointer ${active === p.n ? 'border-[#1B3B2B] bg-[#EDF3EF]' : 'border-stone-200 hover:bg-stone-50'}`}>
                    <span className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0" style={{ background: KIND[p.kind] }}>{p.n}</span>
                    <span><span className="block text-sm font-semibold">{p.name}</span><span className="block text-xs text-stone-600">{p.note}</span></span>
                  </button>
                </li>
              ))}
            </ul>
            {current && (
              <a href={mapsUrl(current.q)} target="_blank" rel="noopener noreferrer" className="pop-in block text-center rounded-lg bg-[#1B3B2B] text-white text-sm font-semibold py-3">
                Buka {current.name} di Google Maps ↗
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-stone-200">
        <p className="text-xs text-stone-600 max-w-xl">Peta ini skema untuk pengenalan, bukan peta batas resmi. Posisi titik dan garis dusun perkiraan; gunakan Google Maps untuk navigasi.</p>
        <a href={ROUTE} target="_blank" rel="noopener noreferrer" className="shrink-0 text-center rounded-lg border-2 border-[#1B3B2B] text-[#1B3B2B] text-sm font-semibold px-4 py-2.5">
          Petunjuk arah ke Balai Desa ↗
        </a>
      </div>
    </div>
  );
}
