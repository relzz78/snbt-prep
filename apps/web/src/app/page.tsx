import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { AiPanel } from "@/components/ai/ai-panel";
import { EXAM_NAME, SUBTESTS, formatDuration } from "@snbt/shared";

export const metadata: Metadata = {
  description:
    "Platform belajar dan simulasi UTBK-SNBT terbuka: tujuh subtes resmi, tryout berwaktu, penilaian IRT, tutor AI dengan API key milikmu.",
};

export default function HomePage() {
  return (
    <div className="shell">
      <SiteHeader />

      <main id="main">
        <section className="hero">
          <div className="container hero__inner">
            <div className="hero__text">
              <h1>belajar sampai skornya naik</h1>
              <p className="lead hero__line">
                Tujuh subtes {EXAM_NAME}, tryout berwaktu, tutor AI dengan key milikmu.
              </p>
              <p className="hero__act">
                <Link href="/settings/ai" className="btn btn--primary">
                  pasang ai
                </Link>
              </p>
              <div className="hero__meta">
                <div>
                  <strong className="num">160</strong>
                  soal per ujian
                </div>
                <div>
                  <strong className="num">195</strong>
                  menit tanpa jeda
                </div>
                <div>
                  <strong className="num">7</strong>
                  subtes resmi
                </div>
              </div>
            </div>
            <AiPanel variant="hero" />
          </div>
        </section>

        <section className="section" id="subtes">
          <div className="container">
            <div className="section__head">
              <h2>tujuh subtes, dua rumpun</h2>
              <p>
                Angka mengikuti kerangka resmi {EXAM_NAME} 2026. Waktu berjalan blocking: satu
                subtes tutup, subtes berikutnya langsung buka.
              </p>
            </div>
            <SubtestTable />
          </div>
        </section>

        <section className="section band" id="byok">
          <div className="container">
            <div className="section__head">
              <h2>key milikmu, bukan key kami</h2>
              <p>Tidak ada API key terpusat. Model apa pun yang kompatibel diterima.</p>
            </div>
            <div className="grid-3">
              <article className="card card--flat">
                <p className="card__index num" aria-hidden="true">
                  1
                </p>
                <h3>isi tiga kolom</h3>
                <p>Base URL, key, nama model. Preset hanya saran.</p>
              </article>
              <article className="card card--flat">
                <p className="card__index num" aria-hidden="true">
                  2
                </p>
                <h3>uji koneksi</h3>
                <p>Status dan latensi milidetik, langsung dari endpoint-mu.</p>
              </article>
              <article className="card card--flat">
                <p className="card__index num" aria-hidden="true">
                  3
                </p>
                <h3>tanpa database</h3>
                <p>Key terenkripsi di browser, diteruskan per permintaan.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section__head">
              <h2>yang menyusul</h2>
              <p>Fondasi dulu: kerangka UI, panel BYOK, kerangka tes.</p>
            </div>
            <div className="grid-4">
              {[
                ["materi", "34 topik kisi-kisi, dibaca per sub-materi."],
                ["latihan", "drill per topik dengan tutor sokrates."],
                ["tryout", "timer divalidasi server, tahan refresh."],
                ["progres", "theta IRT, peta kelemahan, prioritas jurusan."],
              ].map(([title, body]) => (
                <article className="card" key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer__grid">
            <div>
              <p className="wordmark">
                <span className="wordmark__dot" aria-hidden="true" />
                snbt-prep
              </p>
              <p className="footer__brand">Proyek terbuka, lisensi MIT. Bukan produk resmi SNPMB.</p>
            </div>
            <div>
              <h2>produk</h2>
              <ul>
                <li>
                  <Link href="/settings/ai">pengaturan ai</Link>
                </li>
                <li>
                  <Link href="/#subtes">daftar subtes</Link>
                </li>
                <li>
                  <Link href="/#byok">cara kerja</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>sumber</h2>
              <ul>
                <li>
                  <a href="https://snpmb.id/fr/" rel="noreferrer noopener" target="_blank">
                    framework snpmb
                  </a>
                </li>
                <li>
                  <a
                    href="https://simulasi-tes.bppp.kemdikbud.go.id/"
                    rel="noreferrer noopener"
                    target="_blank"
                  >
                    simulasi bppp
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2>proyek</h2>
              <ul>
                <li>
                  <a href="https://github.com/relzz78/snbt-prep" rel="noreferrer noopener">
                    github
                  </a>
                </li>
                <li>
                  <a href="https://github.com/relzz78/snbt-prep/blob/main/LICENSE">
                    lisensi mit
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer__legal">
            <span>snbt-prep, 2026</span>
            <span>dibangun oleh kontributor, untuk siswa</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SubtestTable() {
  return (
    <table className="subtest-table">
      <caption>Kerangka {EXAM_NAME} 2026: jumlah soal dan durasi per subtes.</caption>
      <thead>
        <tr>
          <th scope="col">subtes</th>
          <th scope="col" className="num">
            soal
          </th>
          <th scope="col" className="num">
            durasi
          </th>
          <th scope="col" className="num">
            detik per soal
          </th>
        </tr>
      </thead>
      <tbody>
        {SUBTESTS.map((subtest) => (
          <tr key={subtest.id}>
            <td>
              {subtest.name} <span className="subtest-table__code">({subtest.code})</span>
            </td>
            <td className="num">{subtest.questionCount}</td>
            <td className="num">{formatDuration(subtest.durationSeconds)}</td>
            <td className="num">
              {Number.isInteger(subtest.averageSecondsPerQuestion)
                ? subtest.averageSecondsPerQuestion
                : subtest.averageSecondsPerQuestion.toFixed(1)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
