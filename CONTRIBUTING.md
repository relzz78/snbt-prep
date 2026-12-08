# Berkontribusi

Terima kasih sudah mampir. Proyek ini tumbuh dari kontribusi kecil yang rapi.

## Aturan yang tidak bisa dinegosiasikan

1. **Tidak ada API key atau kredensial di dalam kode.** Semua kredensial masuk `.env.local` yang tidak di-commit. CI menolak secret yang terlihat.
2. **Tidak ada soal atau materi milik pihak ketiga.** Jangan salin soal dari Zenius, Ruangguru, Pahamify, Quipper, atau situs bank soal lain. Yang diterima: soal tulisanmu sendiri, soal berlisensi CC0/CC BY/domain publik, atau materi yang kamu punya izin tertulisnya. Sertakan `license_id` dan atribusi.
3. **Jangan ubah angka blueprint tanpa sumber.** Jumlah soal dan durasi mengikuti framework resmi. Kalau SNPMB mengubah ketentuan, sertakan tautan pengumumannya di pull request.
4. **Format kode mengikuti repo.** TypeScript strict, tanpa `any` baru, nama file kebab-case, komponen PascalCase.

## Alur kerja

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
```

Sebelum membuka pull request:

- `pnpm lint` dan `pnpm typecheck` hijau.
- Perubahan UI sudah dicek di 375px, 768px, 1440px.
- Kalau menyentuh panel BYOK, jalankan uji end-to-end:

```bash
node scripts/mock-provider.mjs &
node scripts/e2e-byok.mjs
```

## Gaya UI

- Warna dan font hanya lewat token di `apps/web/src/styles/tokens.css`. Tidak ada nilai warna literal di komponen.
- Warna dasar obsidian `#080808` ditulis sebagai OKLCH bertint ungu supaya tidak jadi abu mati, aksen royale purple `#9D4EDD` dan `#5A189A` adalah satu pigmen dalam dua kekuatan.
- Animasi hanya `transform` dan `opacity`, selalu punya fallback `prefers-reduced-motion`.
- Setiap elemen interaktif punya `:focus-visible` yang terlihat instan.

## Pesan commit

```
<tipe>(<lingkup>): <ringkasan imperatif>

<alasan singkat bila perlu>
```

Tipe: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `perf`.

Contoh: `feat(ai): uji koneksi menampilkan latensi penyedia`

## Melaporkan bug

Sertakan langkah reproduksi, perilaku yang diharapkan, dan versi Node serta browser. Jangan sertakan API key asli, walau sebagian. Ganti dengan `sk-...`.

## Kode etik

Dengan berkontribusi kamu menyetujui [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
