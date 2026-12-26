# Portal Pengenalan Desa Sidokerto
**Kecamatan Buduran, Kabupaten Sidoarjo, Provinsi Jawa Timur (Kode Kemendagri: 35.15.15.2003 | Kode Pos: 61252)**

**Live Demo:** <https://sidokerto-sidoarjo.netlify.app>

Dikembangkan oleh Tim Studi Independen Teknik Informatika UNESA:
- **Qanitah Khaula Artyana** — Project Lead, Requirements Analysis, UI/UX Design, Database & Deployment.
- **Desty Putri Puspitasari** — Backend Logic, Data Modelling & QA.
- **Bunga Arliana Nabila Syahda** — Frontend Implementation & Content Operations.

---

## Menjalankan di laptop
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Deploy
Ikuti `PANDUAN.md`. Netlify membaca `netlify.toml` (perintah `npm run build`, folder `dist`).

## Arsitektur
- React + TypeScript + Tailwind CSS + `motion` (situs statis di Netlify).
- Database, login admin, dan penyimpanan foto: Supabase (REST, `src/lib/db.ts`). Aturan akses (RLS) di `supabase/setup.sql`.
- Halaman pengelola: `/#admin`.
- Bila database belum dikonfigurasi, situs memakai `src/data/sidokerto-db.json`.
- Asisten Desa mencocokkan kata kunci dengan data portal (`src/lib/assistant.ts`). Ini bukan AI generatif.

## Status & Catatan Data
- **Foto perangkat dan bagan:** diunggah lewat halaman admin.
- **Menunggu konfirmasi desa:** visi dan misi resmi, jumlah penduduk dan KK, pembagian RT per dusun, batas dusun, serta nama desa dan kelurahan tetangga.
