# snbt-prep

Platform belajar dan simulasi **UTBK-SNBT** yang terbuka, gratis, dan membawa API key AI milikmu sendiri (BYOK).

Proyek ini bukan produk resmi SNPMB. Semua materi belajar ditulis ulang dari kisi-kisi publik, dan semua soal yang dipakai untuk latihan adalah soal orisinal atau berlisensi terbuka.

## Apa yang sudah jalan (M1)

- Kerangka monorepo pnpm + Turborepo dengan `apps/web`, `packages/shared`, `packages/ai-client`.
- Landing page dan halaman `/settings/ai` dengan tema gelap obsidian dan aksen ungu.
- **Panel BYOK lengkap**: base URL, API key, nama model bebas, preset penyedia, parameter lanjutan, tombol uji koneksi, dan status AI di navbar.
- API key dienkripsi **AES-GCM 256** dengan kunci non-extractable di IndexedDB. Ciphertext disimpan di `localStorage`. Key tidak pernah masuk database.
- Dua Route Handler: `POST /api/ai/test` (probe koneksi + latensi) dan `POST /api/ai/stream` (penerus SSE).
- Taksonomi tujuh subtes resmi SNBT 2026 beserta 34 topik dan blueprint jumlah soal serta durasinya.
- Uji end-to-end panel BYOK terhadap penyedia OpenAI-compatible tiruan: 12/12 lolos.

## Stack

| Lapisan | Teknologi | Deploy |
| --- | --- | --- |
| Web | Next.js 15 App Router, TypeScript, React 19 | Vercel |
| Engine (M6) | FastAPI, Python 3.12, IRT 3PL | Railway |
| Database (M2) | Supabase Postgres, Auth, RLS, pgvector | Supabase |
| AI | Adapter OpenAI Chat Completions, BYOK | Penyedia pilihanmu |

## Mulai cepat

Butuh Node 18.18 atau lebih baru dan pnpm 9+.

```bash
git clone https://github.com/relzz78/snbt-prep.git
cd snbt-prep
pnpm install
cp .env.example .env.local
pnpm dev
```

Buka http://localhost:3000.

### Memasang AI (BYOK)

1. Buka **pengaturan ai** di navbar.
2. Isi tiga kolom:
   - **base url**, contoh `https://api.deepseek.com/v1` atau `http://localhost:11434/v1` untuk Ollama.
   - **api key**, disimpan terenkripsi di browser ini.
   - **nama model**, teks bebas. Tidak ada allowlist.
3. Klik **uji koneksi**. Status dan latensi muncul di panel dan di navbar.

Preset penyedia hanya mengisi kolom, bukan membatasi. Model apa pun yang berbicara format OpenAI Chat Completions diterima, termasuk model lokal lewat Ollama atau LM Studio.

Catatan penting soal alur key: saat dipakai, key melewati Route Handler snbt-prep sekali jalan lalu diteruskan ke penyedia pilihanmu. Ini membuat penyedia yang memblokir CORS tetap bisa dipakai. Kalau kamu tidak mau key menyentuh server aplikasi, jalankan snbt-prep sendiri.

### Perintah

```bash
pnpm dev         # jalankan web
pnpm build       # build produksi
pnpm lint        # eslint semua paket
pnpm typecheck   # tsc semua paket
node scripts/mock-provider.mjs   # penyedia AI tiruan di :4599 (key: sk-test-123)
pnpm test:e2e    # uji panel BYOK di browser (butuh Chrome + server :3311)
```

Uji `test:e2e` menunggu build produksi dan penyedia tiruan:

```bash
pnpm build
pnpm --filter web start -p 3311   # terminal 1
node scripts/mock-provider.mjs    # terminal 2
pnpm test:e2e                     # terminal 3
```

Chrome dicari di `/usr/bin/google-chrome`; timpa dengan `CHROME_PATH` bila beda.

## Struktur

```
apps/web              Next.js 15, App Router
  src/app             rute: landing, /settings/ai, /api/ai/*
  src/components      header, panel BYOK
  src/lib/ai          keystore AES-GCM, status global
  src/styles          tokens.css, base.css
packages/shared       taksonomi subtes, kontrak BYOK
packages/ai-client    probe koneksi, parser SSE
scripts               penyedia tiruan, uji e2e
```

## Privasi dan keamanan

- Tidak ada API key AI di server, `.env`, log, atau database. Satu-satunya key di repo adalah key palsu milik penyedia tiruan untuk pengujian.
- Key dienkripsi dengan kunci yang dibuat `crypto.subtle.generateKey(..., extractable: false)`. Skrip di halaman yang sama tetap bisa memanggil dekripsi, jadi ini melindungi dari pencurian file `localStorage`, bukan dari XSS. Jangan pasang ekstensi yang tidak dipercaya di browser yang menyimpan key.
- Tombol **lupakan key** menghapus ciphertext dan konfigurasi.

## Peta jalan

| Milestone | Isi | Status |
| --- | --- | --- |
| M1 | Monorepo, shell UI, panel BYOK, taksonomi | selesai |
| M2 | Supabase: auth, RLS, onboarding PTN dan jurusan | berikutnya |
| M3 | Materi: 34 topik, reader KaTeX, direktori sumber | |
| M4 | Drill dan tutor sokrates | |
| M5 | Tryout dengan timer blocking per subtes | |
| M6 | Engine IRT 3PL dan diagnosis kelemahan | |
| M7 | Catatan dan mind map | |
| M8 | Focus timer, pengingat, PWA | |
| M9 | Kuis spaced repetition, buku kesalahan, review soal | |
| M10 | Dashboard progres dan rekomendasi prioritas subtes | |

## Sumber acuan

Kerangka ujian mengikuti dokumen resmi SNPMB: https://snpmb.id/fr/

Angka blueprint (160 soal, 195 menit, tujuh subtes) diverifikasi terhadap framework resmi dan salinan publiknya. Repo tidak memuat soal milik pihak ketiga.

## Lisensi

MIT. Lihat [LICENSE](./LICENSE).
