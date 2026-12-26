import { useState } from 'react';
import { ArrowRight, Building2, FileText, Landmark, MapPin, MessageSquareText } from 'lucide-react';
import type { PageRoute, PortalPublicData } from '../types';
import { SmoothHeroItem, SmoothReveal } from '../components/MotionPrimitives';
import { CountUp } from '../components/CountUp';
import { OfficeStatusBadge } from '../components/OfficeStatus';
import { PhotoPlaceholder } from '../components/PhotoPlaceholder';
import { DUSUN_STYLE, VillageMap } from '../components/VillageMap';
import { Lightbox } from '../components/Lightbox';

interface HomePageProps {
  data: PortalPublicData;
  onNavigate: (route: PageRoute) => void;
  onOpenAi: () => void;
}

const FACILITY_TABS = [
  { key: 'sd', label: 'SD' },
  { key: 'tk', label: 'TK & PAUD' },
  { key: 'pasar', label: 'Pasar' },
  { key: 'ibadah', label: 'Tempat Ibadah' },
  { key: 'wisata', label: 'Wisata' },
  { key: 'tps', label: 'TPS' },
  { key: 'lainnya', label: 'Lainnya' },
] as const;

const wrap = 'max-w-[1200px] mx-auto px-4 sm:px-6';
const h2 = 'font-display text-3xl sm:text-4xl font-semibold text-[#181A18]';
const card = 'bg-white border border-stone-200 rounded-2xl';

function Welcome({ profile }: { profile: PortalPublicData['profile'] }) {
  const [more, setMore] = useState(false);
  const speech = (profile.welcomeSpeech ?? '').trim();
  const parts = speech.split(/\n+/).filter(Boolean);
  return (
    <section className={wrap}>
      <SmoothReveal>
        <div className={`${card} p-5 sm:p-8 grid sm:grid-cols-12 gap-6 items-center`}>
          <div className="sm:col-span-4 lg:col-span-3 w-48 sm:w-full mx-auto">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#EDF3EF] border-4 border-white shadow-lg">
              {profile.leaderPhotoUrl ? (
                <img src={profile.leaderPhotoUrl} alt={profile.leaderName} className="w-full h-full object-cover object-top" />
              ) : (
                <PhotoPlaceholder />
              )}
            </div>
          </div>
          <div className="sm:col-span-8 lg:col-span-9 space-y-3">
            <h2 className={h2}>{speech ? 'Sambutan Kepala Desa' : 'Selamat datang'}</h2>
            {speech ? (
              <>
                {(more ? parts : parts.slice(0, 2)).map((t) => (
                  <p key={t} className="text-lg text-stone-700 leading-relaxed pop-in">{t}</p>
                ))}
                {parts.length > 2 && (
                  <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="min-h-11 text-sm font-semibold text-[#1B3B2B] underline underline-offset-4 cursor-pointer">
                    {more ? 'Tutup' : 'Baca selengkapnya'}
                  </button>
                )}
              </>
            ) : (
              <p className="text-lg text-stone-700 leading-relaxed">
                Mari mengenal Desa Sidokerto lebih dekat: wilayahnya, pelayanannya, warisan sejarahnya, dan capaian warganya.
              </p>
            )}
            <p className="pt-2 font-display text-xl font-semibold">
              {profile.leaderName}
              <span className="block text-sm font-sans font-normal text-stone-600">{profile.leaderTitle}</span>
            </p>
          </div>
        </div>
      </SmoothReveal>
    </section>
  );
}

function Achievements({ list }: { list: NonNullable<PortalPublicData['profile']['achievements']> }) {
  const [open, setOpen] = useState(0);
  if (!list.length) return null;
  return (
    <section className={`${wrap} space-y-6`}>
      <div className="space-y-2">
        <h2 className={h2}>Prestasi Desa Sidokerto</h2>
        <p className="text-stone-600">Ketuk kartu untuk membaca ceritanya.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {list.map((a, i) => (
          <SmoothReveal key={`${a.year}-${a.title}`}>
            <div className={`h-full rounded-2xl p-5 sm:p-6 transition-colors ${open === i ? 'bg-[#142E22] text-white' : 'bg-white border border-stone-200'}`}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="w-full text-left flex items-center gap-4 cursor-pointer">
                <span className="shrink-0 w-16 h-16 rounded-full bg-[#F3C76B] text-[#3D2A05] flex items-center justify-center font-display font-bold text-lg">{a.year}</span>
                <span className="font-display text-xl font-semibold leading-snug">{a.title}</span>
              </button>
              {open === i && (
                <div className="pt-3 space-y-2 pop-in">
                  <p className="text-white/85">{a.description}</p>
                  {a.sourceUrl && (
                    <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-sm underline">Lihat sumber ↗</a>
                  )}
                </div>
              )}
            </div>
          </SmoothReveal>
        ))}
      </div>
    </section>
  );
}

export function HomePage({ data, onNavigate, onOpenAi }: HomePageProps) {
  const { profile, stats, heritage, announcements } = data;
  const [dusunId, setDusunId] = useState(stats.dusunList[0]?.id ?? '');
  const [tab, setTab] = useState<(typeof FACILITY_TABS)[number]['key']>('sd');
  const [photo, setPhoto] = useState<number | null>(null);
  const [allNews, setAllNews] = useState<string | null>(null);
  const dusun = stats.dusunList.find((d) => d.id === dusunId) ?? stats.dusunList[0];
  const items = dusun.facilities?.[tab] ?? [];

  const go = (r: PageRoute) => { onNavigate(r); window.scrollTo({ top: 0 }); };
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const quick = [
    { icon: FileText, title: 'Urus Surat', text: 'Syarat, jam buka, kontak', act: () => go('kontak') },
    { icon: MapPin, title: 'Peta Desa', text: 'Dusun, pasar, sekolah', act: () => jump('peta-desa') },
    { icon: Building2, title: 'Perangkat Desa', text: 'Kenali yang melayani', act: () => go('profil') },
    { icon: Landmark, title: 'Makam Aulia Sono', text: 'Sejarah dan ziarah', act: () => go('religi') },
  ];

  const kpi = [
    { label: 'Dusun', value: stats.totalDusun },
    { label: 'Rukun Warga', value: stats.totalRw },
    { label: 'Rukun Tetangga', value: stats.totalRt },
    { label: 'Luas (Ha)', value: stats.areaHectares, decimals: 2 },
    { label: 'Desa tetangga', value: stats.neighborDesaCount ?? 7 },
    { label: 'Kelurahan tetangga', value: stats.neighborKelurahanCount ?? 1 },
  ];

  return (
    <div className="space-y-16 lg:space-y-24 pb-8">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#10261C] text-white">
        <img src="/assets/sidokerto/pendopo_parkir_makam_sono.jpg" alt="" className="absolute inset-0 -z-10 w-full h-full object-cover slow-zoom" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B1C14] via-[#0B1C14]/80 to-[#0B1C14]/45" />
        <div className={`${wrap} pt-12 sm:pt-20 pb-8 space-y-6`}>
          <SmoothHeroItem delay={0.05}>
            <p className="inline-block rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-sm font-semibold">
              Kecamatan Buduran · Kabupaten Sidoarjo · 61252
            </p>
          </SmoothHeroItem>
          <SmoothHeroItem delay={0.12}>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.05] max-w-3xl">
              {profile.tagline}
            </h1>
          </SmoothHeroItem>
          <SmoothHeroItem delay={0.2}>
            <p className="text-lg sm:text-xl text-white/90 max-w-2xl leading-relaxed">{profile.heroDescription}</p>
          </SmoothHeroItem>
          <SmoothHeroItem delay={0.28}>
            <div className="flex flex-wrap items-center gap-3">
              <OfficeStatusBadge />
              <button type="button" onClick={onOpenAi} className="inline-flex items-center gap-2 min-h-11 rounded-full bg-[#C87643] hover:bg-[#B26435] px-5 text-sm font-semibold cursor-pointer">
                <MessageSquareText className="w-4 h-4" /> Tanya Asisten Desa
              </button>
            </div>
          </SmoothHeroItem>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
            {quick.map((q, i) => (
              <SmoothHeroItem key={q.title} delay={0.34 + i * 0.07}>
                <button type="button" onClick={q.act} className="group w-full h-full text-left rounded-2xl bg-white text-[#181A18] p-4 sm:p-5 cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all">
                  <span className="w-11 h-11 rounded-xl bg-[#EDF3EF] text-[#1B3B2B] flex items-center justify-center mb-3 group-hover:bg-[#1B3B2B] group-hover:text-white transition-colors">
                    <q.icon className="w-5 h-5" />
                  </span>
                  <span className="block font-semibold text-base">{q.title}</span>
                  <span className="block text-sm text-stone-600">{q.text}</span>
                </button>
              </SmoothHeroItem>
            ))}
          </div>
        </div>
      </section>

      {/* Sambutan */}
      <Welcome profile={profile} />

      {/* Angka + peta */}
      <section id="peta-desa" className={`${wrap} space-y-6 scroll-mt-20`}>
        <div className="space-y-2">
          <h2 className={h2}>Kenali wilayah kami</h2>
          <p className="text-stone-600">Ketuk warna dusun di peta untuk melihat isinya.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {kpi.map((k) => (
            <div key={k.label} className={`${card} p-4`}>
              <p className="font-display text-3xl font-semibold text-[#1B3B2B]"><CountUp value={k.value} decimals={k.decimals} /></p>
              <p className="text-sm text-stone-600">{k.label}</p>
            </div>
          ))}
        </div>
        <VillageMap dusun={stats.dusunList} selected={dusunId} onSelect={setDusunId} />

        {/* Info per dusun */}
        <div className={`${card} overflow-hidden`}>
          <div className="grid grid-cols-3" role="tablist" aria-label="Pilih dusun">
            {stats.dusunList.map((d) => (
              <button key={d.id} type="button" role="tab" aria-selected={d.id === dusunId} onClick={() => setDusunId(d.id)}
                className="py-4 px-2 text-sm sm:text-base font-bold border-b-4 cursor-pointer transition-colors"
                style={{ borderColor: d.id === dusunId ? DUSUN_STYLE[d.id]?.stroke : 'transparent', background: d.id === dusunId ? `${DUSUN_STYLE[d.id]?.fill}33` : undefined }}>
                {d.name}
              </button>
            ))}
          </div>
          <div key={`${dusunId}-${tab}`} className="p-5 sm:p-6 space-y-4 pop-in">
            <p className="text-stone-700">{dusun.notes}</p>
            <div className="flex gap-6 text-sm">
              <span><strong className="text-2xl font-display">{dusun.rwCount}</strong> RW</span>
              <span><strong className="text-2xl font-display">{dusun.rtCount}</strong> RT</span>
              <span><strong className="text-2xl font-display">{dusun.estimatedKk.toLocaleString('id-ID')}</strong> KK</span>
              {dusun.populationCount != null && (
                <span><strong className="text-2xl font-display">{dusun.populationCount.toLocaleString('id-ID')}</strong> jiwa</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {FACILITY_TABS.map((t) => (
                <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => setTab(t.key)}
                  className={`min-h-11 px-4 rounded-full border text-sm font-semibold cursor-pointer ${tab === t.key ? 'bg-[#1B3B2B] text-white border-[#1B3B2B]' : 'border-stone-300'}`}>
                  {t.label}
                </button>
              ))}
            </div>
            {items.length ? (
              <ul className="grid sm:grid-cols-2 gap-2">
                {items.map((it) => (
                  <li key={it}>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${it.split(',')[0]} Sidokerto Buduran`)}`} target="_blank" rel="noopener noreferrer"
                      className="flex gap-2 h-full rounded-lg border border-stone-200 p-3 text-sm hover:border-[#1B3B2B] hover:bg-[#F7F8F6]">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#8C4A27]" /> {it}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-stone-600 rounded-lg border border-dashed border-stone-300 p-4">Belum ada yang terdata di {dusun.name}.</p>
            )}
          </div>
        </div>
      </section>

      {/* Kependudukan */}
      <section className={`${wrap} space-y-6`}>
        <div className="space-y-2">
          <h2 className={h2}>Statistik kependudukan</h2>
          <p className="text-stone-600">Periode {stats.population?.periodLabel}. {stats.population?.updateCycle}.</p>
          <p className="text-stone-600">{stats.statsStatusNote}</p>
        </div>
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 rounded-2xl bg-[#142E22] text-white p-6 space-y-5">
            <div>
              <p className="font-display text-5xl font-semibold"><CountUp value={stats.populationEstimate} /></p>
              <p className="text-white/75">jiwa</p>
            </div>
            <div>
              <p className="font-display text-4xl font-semibold"><CountUp value={stats.householdsEstimate} /></p>
              <p className="text-white/75">kepala keluarga (KK)</p>
            </div>
            {(stats.population?.maleCount != null || stats.population?.femaleCount != null) && (
              <dl className="grid grid-cols-2 gap-3 border-t border-white/20 pt-4">
                {([['Laki-laki', stats.population?.maleCount], ['Perempuan', stats.population?.femaleCount]] as const).map(([label, n]) => (
                  <div key={label}>
                    <dd className="font-display text-2xl font-semibold">{n != null ? n.toLocaleString('id-ID') : '-'}</dd>
                    <dt className="text-sm text-white/75">{label}</dt>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className={`${card} lg:col-span-8 p-6 space-y-5`}>
            <h3 className="font-display text-xl font-semibold">Sebaran KK per dusun</h3>
            {stats.dusunList.map((d) => {
              const pct = stats.householdsEstimate ? Math.min(100, (d.estimatedKk / stats.householdsEstimate) * 100) : 0;
              return (
                <SmoothReveal key={d.id}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold">{d.name}</span>
                    <span className="tabular-nums">{d.estimatedKk.toLocaleString('id-ID')} KK · {pct.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%</span>
                  </div>
                  <div className="h-4 rounded-full bg-stone-100 overflow-hidden">
                    <div className="h-full rounded-full grow-bar" style={{ width: `${pct}%`, background: DUSUN_STYLE[d.id]?.fill }} />
                  </div>
                </SmoothReveal>
              );
            })}
            <p className="text-xs text-stone-600 pt-2 border-t border-stone-200">{stats.population?.note}</p>
          </div>
        </div>
      </section>

      {/* Prestasi */}
      <Achievements list={profile.achievements ?? []} />

      {/* Dokumentasi */}
      <section className={`${wrap} space-y-6`}>
        <div className="space-y-2">
          <h2 className={h2}>Dokumentasi foto</h2>
          <p className="text-stone-600">Ketuk foto untuk memperbesar, geser untuk melihat yang lain.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[9rem] sm:auto-rows-[12rem] gap-3">
          {heritage.gallery.map((g, i) => (
            <button key={g.id} type="button" onClick={() => setPhoto(i)} aria-label={`Perbesar foto ${g.title}`}
              className={`group relative overflow-hidden rounded-xl bg-stone-200 cursor-pointer ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
              <img src={g.imageUrl} alt={g.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent text-white text-left text-xs sm:text-sm font-semibold p-3 pt-8">{g.title}</span>
            </button>
          ))}
        </div>
        <Lightbox items={heritage.gallery.map((g) => ({ src: g.imageUrl, title: g.title, caption: g.caption }))} index={photo} onChange={setPhoto} />
      </section>

      {/* Kabar */}
      <section className={`${wrap} space-y-6`}>
        <h2 className={h2}>Kabar desa</h2>
        <ol className="border-l-4 border-[#1B3B2B]/20 ml-2 space-y-4">
          {announcements.map((a) => {
            const open = allNews === a.id;
            return (
              <li key={a.id} className="relative pl-6">
                <span className="absolute -left-[11px] top-6 w-[18px] h-[18px] rounded-full bg-[#1B3B2B] border-4 border-[#F7F8F6]" />
                <div className={`${card} p-5`}>
                  <button type="button" aria-expanded={open} onClick={() => setAllNews(open ? null : a.id)} className="w-full text-left cursor-pointer">
                    <span className="block text-sm font-semibold text-[#8C4A27]">{a.publishedDate} · {a.category}</span>
                    <span className="block font-display text-xl font-semibold">{a.title}</span>
                    <span className="block text-sm text-stone-600">{a.summary}</span>
                    <span className="block text-sm font-semibold text-[#1B3B2B] mt-2">{open ? 'Tutup ▲' : 'Baca selengkapnya ▼'}</span>
                  </button>
                  {open && (
                    <div className="pt-3 mt-3 border-t border-stone-200 space-y-2 pop-in">
                      <p className="text-sm leading-relaxed">{a.content}</p>
                      <p className="text-xs text-stone-500">
                        {a.author}
                        {a.sourceUrl && <> · <a className="underline" href={a.sourceUrl} target="_blank" rel="noopener noreferrer">Lihat sumber</a></>}
                      </p>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={() => go('religi')} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B3B2B] cursor-pointer">
          Jelajahi Makam Aulia Sono <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
