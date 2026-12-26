import type { PortalPublicData } from '../types';
import { hoursText, officeStatus } from '../components/OfficeStatus';

/** Asisten tanpa server: menjawab hanya dari data portal, jadi selalu sama dengan isi situs. */
export function answerFromData(question: string, d: PortalPublicData): string {
  const q = question.toLowerCase().replace(/[^\p{L}\p{N}\s/]/gu, ' ');
  const has = (re: RegExp) => re.test(q);
  const { profile: p, stats: s, officials, heritage, announcements } = d;
  const facility = (key: 'sd' | 'tps' | 'pasar' | 'tk' | 'ibadah' | 'wisata') =>
    s.dusunList.map((x) => `• ${x.name}: ${x.facilities?.[key]?.join('; ') || 'belum terdata'}`).join('\n');
  const st = officeStatus();

  if (has(/\b(rute|arah|menuju|dari|surabaya|bungurasih|stasiun|tol)\b/)) {
    const id = has(/barat/) ? 'route-barat' : has(/surabaya|bungurasih|juanda|bandara/) ? 'route-bungurasih' : has(/stasiun/) ? 'route-stasiun' : 'route-tol';
    const r = heritage.routes.find((x) => x.id === id) ?? heritage.routes[0];
    return `${r.origin} (perkiraan ${r.duration}):\n${r.steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}`;
  }
  if (has(/\b(jam|buka|tutup|jadwal|libur|hari)\b/) && !has(/museum|makam|ziarah/))
    return `Jam layanan Kantor Desa:\n• Senin–Kamis ${hoursText().monThu}\n• Jumat ${hoursText().fri}\n• Sabtu–Minggu libur\nSaat ini ${st.open ? 'buka' : 'tutup'}, ${st.detail}. Hari libur nasional mengikuti kalender pemerintah.`;
  if (has(/\b(surat|ktp|kk|akta|domisili|sktm|nikah|pindah|kia|ngurus|urus)\b/))
    return `Bawa surat pengantar RT/RW, fotokopi KK, dan KTP asli ke Balai Desa (${p.officeAddress}).\nBisa juga daring:\n• Surat keterangan desa: sipraja.sidoarjokab.go.id\n• KTP, KK, akta: plavon.sidoarjokab.go.id\nPersyaratan tiap surat bisa berbeda, tanyakan dulu ke ${p.phone}.`;
  if (has(/\b(alamat|kontak|telp|telepon|nomor|email|balai|kantor|dimana|di mana)\b/) && !has(/pasar|sd|sekolah|sampah|tps|makam|museum/))
    return `${p.officeAddress}\nTelepon: ${p.phone}\nEmail: ${p.email}`;
  if (has(/\b(visi|misi)\b/))
    return `Visi: ${p.vision}\n${p.missions.map((m) => `• ${m}`).join('\n')}\n(${p.visionSource ?? ''})`;
  if (has(/\b(penduduk|warga|jiwa|populasi|kepala keluarga|jumlah kk)\b/))
    return `Sekitar ${s.populationEstimate.toLocaleString('id-ID')} jiwa dan ${s.householdsEstimate.toLocaleString('id-ID')} KK (${s.population?.periodLabel}). Angka ini masih menunggu konfirmasi Pemerintah Desa.`;
  if (has(/\b(dusun|rt|rw|wilayah|batas)\b/))
    return `Ada ${s.totalDusun} dusun, ${s.totalRw} RW, ${s.totalRt} RT:\n${s.dusunList.map((x) => `• ${x.name}: ${x.rwCount} RW, ${x.rtCount} RT`).join('\n')}\nBerbatasan dengan ${s.neighborDesaCount} desa dan ${s.neighborKelurahanCount} kelurahan.`;
  if (has(/\b(tk|paud)\b/)) return `TK dan PAUD:\n${facility('tk')}`;
  if (has(/\b(masjid|musholla|mushola|langgar|ibadah)\b/)) return `Tempat ibadah:\n${facility('ibadah')}`;
  if (has(/\bwisata\b/)) return `Wisata:\n${facility('wisata')}`;
  if (has(/\b(prestasi|juara|penghargaan)\b/))
    return (p.achievements ?? []).map((a) => `• ${a.year}: ${a.title}`).join('\n') || 'Belum ada data prestasi.';
  if (has(/\b(sd|sekolah|mi)\b/)) return `Sekolah dasar:\n${facility('sd')}`;
  if (has(/\b(pasar|belanja)\b/)) return `Pasar:\n${facility('pasar')}`;
  if (has(/\b(sampah|tps|tpst)\b/)) return `Pengelolaan sampah:\n${facility('tps')}`;
  if (has(/\b(museum|tantular)\b/))
    return 'Museum Negeri Mpu Tantular ada di Jl. Raya Buduran, di kawasan perbatasan timur desa. Cek jam buka terbaru ke museum sebelum datang.';
  if (has(/\b(makam|ziarah|sono|muhayyin|sejarah|aulia|pondok)\b/))
    return `${heritage.openingDropCap}\n\nWaktu ziarah: ${heritage.visitingHours}`;
  if (has(/\b(berita|kabar|pengumuman|terbaru|update)\b/))
    return announcements.map((a) => `• ${a.publishedDate}: ${a.title}`).join('\n');
  const staff = officials.filter((o) => has(/\b(perangkat|struktur)\b/) ||
    `${o.name} ${o.role}`.toLowerCase().split(/[^\p{L}]+/u).some((w) => w.length > 3 && !['desa', 'kepala', 'seksi', 'urusan'].includes(w) && q.includes(w)));
  if (has(/\b(kades|lurah|kepala desa)\b/))
    return `Kepala Desa Sidokerto: Bapak ${p.leaderName}. ${p.leaderGreeting}`;
  if (staff.length) return staff.map((o) => `• ${o.role}: ${o.name || 'nama belum diisi'}`).join('\n');
  if (has(/\b(halo|hai|hi|pagi|siang|sore|malam|assalamu\w*|permisi)\b/))
    return 'Halo! Saya bisa bantu soal jam layanan, pengurusan surat, rute, dusun, sekolah, pasar, sampah, perangkat desa, dan Makam Aulia Sono.';
  return `Maaf, saya belum punya jawabannya di data portal. Coba tanya soal jam layanan, surat, rute, dusun, sekolah, pasar, atau makam. Untuk hal lain, hubungi Kantor Desa ${p.phone}.`;
}
