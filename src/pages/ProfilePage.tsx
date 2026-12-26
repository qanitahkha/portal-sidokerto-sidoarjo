import { useEffect, useState } from 'react';
import type { PageRoute, PortalPublicData, VillageOfficial } from '../types';
import { SmoothHeroItem, SmoothReveal } from '../components/MotionPrimitives';
import { Lightbox } from '../components/Lightbox';
import { PhotoPlaceholder } from '../components/PhotoPlaceholder';

interface ProfilePageProps {
  data: PortalPublicData;
  onNavigate: (route: PageRoute) => void;
}

const wrap = 'max-w-[1200px] mx-auto px-4 sm:px-6';
const h2 = 'font-display text-3xl sm:text-4xl font-semibold text-[#181A18]';

const TIERS = [
  { key: 'Pimpinan', title: 'Kepala Desa', color: '#8C4A27' },
  { key: 'Sekretariat', title: 'Sekretariat', color: '#1B3B2B' },
  { key: 'Pelaksana Teknis', title: 'Kepala Seksi', color: '#1D4ED8' },
  { key: 'Kewilayahan', title: 'Kepala Dusun', color: '#B45F12' },
] as const;

/** Nama berkas foto: nama orang, huruf kecil, spasi jadi strip. Contoh: dwi-mulyaningsih.jpg */
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const photoOf = (o: VillageOfficial) => o.photoUrl || (o.name ? `/assets/perangkat/${slug(o.name)}.jpg` : '');
function Avatar({ o }: { o: VillageOfficial }) {
  const [failed, setFailed] = useState(false);
  const src = photoOf(o);
  return (
    <span className="block w-full overflow-hidden aspect-[4/5] bg-[#EDF3EF]">
      {failed || !src ? (
        <PhotoPlaceholder />
      ) : (
        <img key={src} src={src} alt={`${o.name || o.role}`} loading="lazy" onError={() => setFailed(true)} className="w-full h-full object-cover object-top" />
      )}
    </span>
  );
}

export function ProfilePage({ data, onNavigate }: ProfilePageProps) {
  const { profile, stats, officials } = data;
  const [person, setPerson] = useState<VillageOfficial | null>(null);
  const [mission, setMission] = useState(0);
  const [chartOpen, setChartOpen] = useState<number | null>(null);
  const [chartMissing, setChartMissing] = useState(false);
  const chart = profile.structureChartUrl || '/assets/perangkat/bagan-struktur.jpg';
  const people = [...officials].sort((a, b) => a.rankOrder - b.rankOrder);

  useEffect(() => {
    if (!person) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setPerson(null);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [person]);

  const boundaries = [
    ['Utara', profile.boundaries.north], ['Selatan', profile.boundaries.south],
    ['Barat', profile.boundaries.west], ['Timur', profile.boundaries.east],
  ];

  return (
    <div className="space-y-16 lg:space-y-24 pb-8">
      <section className="bg-white border-b border-stone-200">
        <div className={`${wrap} py-10 grid lg:grid-cols-2 gap-8 items-center`}>
          <SmoothHeroItem>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight">Profil Desa Sidokerto</h1>
            <p className="text-lg text-stone-700 leading-relaxed mt-4">{profile.shortHistory}</p>
          </SmoothHeroItem>
          <SmoothHeroItem delay={0.1}>
            <img src={profile.officePhotoUrl} alt="Balai Desa Sidokerto" className="w-full rounded-2xl border border-stone-200" />
          </SmoothHeroItem>
        </div>
      </section>

      {/* Visi misi */}
      <section className={wrap}>
        <SmoothReveal>
          <div className="rounded-3xl bg-[#142E22] text-white p-6 sm:p-10 grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm font-semibold text-[#E0AA7A]">Visi Kepala Desa</p>
              <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-tight">“{profile.vision}”</h2>
              {profile.leaderPhotoUrl && (
                <img src={profile.leaderPhotoUrl} alt={profile.leaderName} className="w-40 aspect-[4/5] object-cover object-top rounded-xl border border-white/25" />
              )}
              <p className="font-semibold">Bapak {profile.leaderName}<span className="block text-sm font-normal text-white/75">{profile.leaderTitle}</span></p>
              <p className="text-sm text-white/80 leading-relaxed">{profile.leaderGreeting}</p>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <p className="text-sm font-semibold text-[#E0AA7A]">Program prioritas, ketuk untuk membuka</p>
              {profile.missions.map((m, i) => {
                const [title, ...rest] = m.split(':');
                const open = mission === i;
                return (
                  <button key={m} type="button" aria-expanded={open} onClick={() => setMission(open ? -1 : i)}
                    className={`w-full text-left rounded-xl p-4 border cursor-pointer transition-colors ${open ? 'bg-white text-[#181A18] border-white' : 'border-white/25 hover:bg-white/10'}`}>
                    <span className="flex justify-between gap-3 font-semibold text-lg"><span>{rest.length ? title : `Misi ${i + 1}`}</span><span>{open ? '−' : '+'}</span></span>
                    {open && <span className="block text-sm mt-1.5 pop-in">{(rest.length ? rest.join(':') : title).trim().replace(/^./, (c) => c.toUpperCase())}</span>}
                  </button>
                );
              })}
              <p className="text-xs text-white/65">{profile.visionSource}</p>
            </div>
          </div>
        </SmoothReveal>
      </section>

      {/* Bagan: foto saja */}
      <section className={`${wrap} space-y-5`}>
        <h2 className={h2}>Bagan struktur organisasi</h2>
        {chartMissing ? (
          <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white py-16 px-6 text-center text-stone-600">Foto bagan struktur sedang disiapkan.</div>
        ) : (
          <button type="button" onClick={() => setChartOpen(0)} className="block w-full rounded-2xl overflow-hidden border border-stone-200 bg-white cursor-zoom-in">
            <img src={chart} alt="Bagan struktur organisasi Pemerintah Desa Sidokerto" onError={() => setChartMissing(true)} className="w-full h-auto" />
          </button>
        )}
        <Lightbox items={[{ src: chart, title: 'Bagan struktur organisasi' }]} index={chartOpen} onChange={setChartOpen} />
      </section>

      {/* Perangkat: foto + informasi */}
      <section className={`${wrap} space-y-8`}>
        <div className="space-y-2">
          <h2 className={h2}>Perangkat desa</h2>
          <p className="text-stone-600">Ketuk kartu untuk melihat tugasnya.</p>
        </div>
        {TIERS.map((tier) => {
          const list = people.filter((p) => p.category === tier.key);
          if (!list.length) return null;
          return (
            <div key={tier.key} className="space-y-3">
              <h3 className="flex items-center gap-3 font-display text-xl font-semibold"><span className="w-8 h-1.5 rounded-full" style={{ background: tier.color }} />{tier.title}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {list.map((o) => (
                  <SmoothReveal key={o.id}>
                    <button type="button" onClick={() => setPerson(o)} className="group w-full h-full text-left bg-white border border-stone-200 rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-lg transition-all flex flex-col">
                      <Avatar key={o.photoUrl} o={o} />
                      <span className="block p-3 sm:p-4 border-t-4 flex-1" style={{ borderColor: tier.color }}>
                        <span className="block font-display font-semibold leading-snug min-h-5">{o.name}</span>
                        <span className="block text-sm text-stone-600 leading-snug mt-1">{o.role.replace(/\s*\([^)]*\)/g, '')}</span>
                      </span>
                    </button>
                  </SmoothReveal>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {person && (
        <div role="dialog" aria-modal="true" aria-label={person.name || person.role} className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-3" onClick={() => setPerson(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto grid grid-cols-5 pop-in" onClick={(e) => e.stopPropagation()}>
            <div className="col-span-2"><Avatar key={person.id} o={person} /></div>
            <div className="col-span-3 p-4 sm:p-5 space-y-2">
              <p className="font-display text-xl font-semibold leading-tight">{person.name}</p>
              <p className="text-sm font-semibold text-[#8C4A27]">{person.role}</p>
              <p className="text-sm text-stone-700 leading-relaxed">{person.dutySummary}</p>
              <p className="text-xs text-stone-500">{person.nipOrSk}</p>
            </div>
            <button type="button" autoFocus onClick={() => setPerson(null)} className="col-span-5 m-3 rounded-lg bg-[#1B3B2B] text-white font-semibold py-3 cursor-pointer">Tutup</button>
          </div>
        </div>
      )}

      <section className={`${wrap} space-y-5`}>
        <h2 className={h2}>Batas wilayah</h2>
        <p className="text-stone-600">{stats.totalDusun} dusun, berbatasan dengan {stats.neighborDesaCount} desa dan {stats.neighborKelurahanCount} kelurahan.</p>
        <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {boundaries.map(([k, v]) => (
            <div key={k} className="bg-white border border-stone-200 rounded-2xl p-5">
              <dt className="text-sm font-semibold text-[#8C4A27]">Sebelah {k}</dt>
              <dd className="mt-1">{v}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => onNavigate('kontak')} className="text-sm font-semibold text-[#1B3B2B] underline underline-offset-4 cursor-pointer">Lihat kontak dan jam layanan</button>
      </section>
    </div>
  );
}
