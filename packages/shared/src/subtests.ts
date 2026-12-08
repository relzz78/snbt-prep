/**
 * Taksonomi UTBK-SNBT.
 *
 * Angka blueprint mengikuti kerangka resmi SNPMB 2026 (snpmb.id/fr):
 * 7 subtes, 160 soal, 195 menit, sistem waktu blocking.
 * Taksonomi topik ditulis ulang dari kisi-kisi publik, bukan salinan bank soal.
 */

export type ExamGroupId = "tps" | "literasi";

export type SubtestId = "pu" | "ppu" | "pbm" | "pk" | "lbi" | "lbe" | "pm";

export type QuestionFormat =
  | "multiple_choice"
  | "complex_multiple_choice_table"
  | "short_answer";

export interface Topic {
  readonly id: string;
  readonly category: string;
  readonly title: string;
  readonly subTopics: readonly string[];
}

export interface Subtest {
  readonly id: SubtestId;
  readonly code: string;
  readonly name: string;
  readonly group: ExamGroupId;
  readonly questionCount: number;
  readonly durationSeconds: number;
  readonly averageSecondsPerQuestion: number;
  readonly topics: readonly Topic[];
}

export interface ExamGroup {
  readonly id: ExamGroupId;
  readonly name: string;
  readonly description: string;
  readonly questionCount: number;
  readonly durationSeconds: number;
  readonly subtests: readonly SubtestId[];
}

export const EXAM_NAME = "UTBK-SNBT" as const;
export const EXAM_ORGANIZER = "SNPMB BPPP Kemdikbud" as const;
export const BLUEPRINT_YEAR = 2026 as const;

/** Total waktu ujian resmi: 195 menit, tanpa jeda. */
export const TOTAL_DURATION_SECONDS = 195 * 60;
export const TOTAL_QUESTION_COUNT = 160;

export const QUESTION_FORMATS: ReadonlyArray<{
  readonly id: QuestionFormat;
  readonly label: string;
  readonly description: string;
}> = [
  {
    id: "multiple_choice",
    label: "Pilihan Ganda Tunggal",
    description: "Memilih satu jawaban paling tepat dari lima opsi A sampai E.",
  },
  {
    id: "complex_multiple_choice_table",
    label: "Pilihan Majemuk Kompleks",
    description: "Tabel pernyataan dengan dua pilihan evaluasi per baris, benar/salah atau ya/tidak.",
  },
  {
    id: "short_answer",
    label: "Isian Singkat",
    description: "Melengkapi rumpang dengan angka atau kata singkat tanpa opsi.",
  },
];

export const EXAM_GROUPS: readonly ExamGroup[] = [
  {
    id: "tps",
    name: "Tes Potensi Skolastik",
    description:
      "Mengukur kemampuan kognitif yang dianggap penting untuk keberhasilan di pendidikan tinggi.",
    questionCount: 90,
    durationSeconds: 90 * 60,
    subtests: ["pu", "ppu", "pbm", "pk"],
  },
  {
    id: "literasi",
    name: "Tes Literasi",
    description:
      "Mengukur kemampuan memahami, mengevaluasi, dan merefleksikan bacaan serta menerapkan matematika pada konteks nyata.",
    questionCount: 70,
    durationSeconds: 105 * 60,
    subtests: ["lbi", "lbe", "pm"],
  },
];

export const SUBTESTS: readonly Subtest[] = [
  {
    id: "pu",
    code: "PU",
    name: "Penalaran Umum",
    group: "tps",
    questionCount: 30,
    durationSeconds: 30 * 60,
    averageSecondsPerQuestion: 60,
    topics: [
      {
        id: "pu-01",
        category: "Penalaran Induktif",
        title: "Kesesuaian pernyataan dengan fakta bacaan",
        subTopics: [
          "Evaluasi pernyataan pasti benar, mungkin benar, pasti salah, dan tidak relevan",
          "Identifikasi fakta eksplisit dan implisit dalam paragraf",
        ],
      },
      {
        id: "pu-02",
        category: "Penalaran Induktif",
        title: "Analisis hubungan sebab akibat",
        subTopics: [
          "Menentukan penyebab utama dan akibat langsung",
          "Membedakan korelasi dan kausalitas",
        ],
      },
      {
        id: "pu-03",
        category: "Penalaran Induktif",
        title: "Penguatan dan pelemahan argumen",
        subTopics: [
          "Menentukan premis tambahan yang memperkuat simpulan",
          "Menentukan bukti yang melemahkan atau membantah argumen",
        ],
      },
      {
        id: "pu-04",
        category: "Penalaran Deduktif",
        title: "Logika matematika dasar dan kuantor",
        subTopics: [
          "Kuantor universal dan eksistensial",
          "Implikasi, konvers, invers, dan kontraposisi",
          "Ekuivalensi logika dan negasi pernyataan majemuk",
        ],
      },
      {
        id: "pu-05",
        category: "Penalaran Deduktif",
        title: "Penarikan simpulan logis",
        subTopics: ["Modus ponens dan modus tollens", "Silogisme kategorik dan silogisme hipotesis"],
      },
      {
        id: "pu-06",
        category: "Penalaran Deduktif",
        title: "Penalaran analitik",
        subTopics: [
          "Penentuan urutan peringkat atau antrean",
          "Pengaturan posisi duduk melingkar maupun sejajar",
          "Penjadwalan kegiatan dengan syarat batas",
        ],
      },
      {
        id: "pu-07",
        category: "Penalaran Kuantitatif",
        title: "Pola bilangan, huruf, dan gambar",
        subTopics: [
          "Barisan bilangan bertingkat, larik, dan Fibonacci",
          "Pola alfabet dan sandi geser sederhana",
          "Pola operasi aritmatika dalam diagram",
        ],
      },
      {
        id: "pu-08",
        category: "Penalaran Kuantitatif",
        title: "Aritmatika dasar dan interpretasi data",
        subTopics: [
          "Operasi pecahan, desimal, dan persentase cepat",
          "Perbandingan kuantitas dan pembacaan tren grafik atau tabel",
        ],
      },
    ],
  },
  {
    id: "ppu",
    code: "PPU",
    name: "Pengetahuan dan Pemahaman Umum",
    group: "tps",
    questionCount: 20,
    durationSeconds: 15 * 60,
    averageSecondsPerQuestion: 45,
    topics: [
      {
        id: "ppu-01",
        category: "Pemahaman Wacana",
        title: "Ide pokok, tujuan, dan sikap penulis",
        subTopics: [
          "Menentukan gagasan utama paragraf dan bacaan",
          "Mengidentifikasi tujuan penulisan dan keberpihakan penulis",
        ],
      },
      {
        id: "ppu-02",
        category: "Semantik",
        title: "Relasi makna dan makna kontekstual",
        subTopics: [
          "Sinonim dan antonim sesuai konteks kalimat",
          "Makna denotatif, konotatif, polisemi, dan idiom",
        ],
      },
      {
        id: "ppu-03",
        category: "Semantik",
        title: "Pergeseran makna kata",
        subTopics: [
          "Ameliorasi dan peyorasi",
          "Asosiasi, sinestesia, generalisasi, dan spesialisasi",
        ],
      },
      {
        id: "ppu-04",
        category: "Morfologi",
        title: "Proses pembentukan kata",
        subTopics: [
          "Afiksasi dan makna imbuhan",
          "Reduplikasi dan pemajemukan",
        ],
      },
      {
        id: "ppu-05",
        category: "Sintaksis dan Koherensi",
        title: "Kelas kata, frasa, dan hubungan antarparagraf",
        subTopics: [
          "Identifikasi kelas kata dan pola frasa",
          "Hubungan logis antarparagraf",
        ],
      },
    ],
  },
  {
    id: "pbm",
    code: "PBM",
    name: "Pemahaman Bacaan dan Menulis",
    group: "tps",
    questionCount: 20,
    durationSeconds: 25 * 60,
    averageSecondsPerQuestion: 75,
    topics: [
      {
        id: "pbm-01",
        category: "Pemilihan Gagasan",
        title: "Judul bacaan, diksi, dan kelengkapan teks",
        subTopics: [
          "Menentukan judul yang paling akurat dan sesuai kaidah",
          "Memilih diksi baku dan melengkapi kalimat atau paragraf rumpang",
        ],
      },
      {
        id: "pbm-02",
        category: "Penataan Gagasan",
        title: "Struktur kalimat dan kepaduan paragraf",
        subTopics: [
          "Menentukan inti kalimat",
          "Penggabungan dan pemvariasian kalimat tanpa mengubah makna",
          "Pengurutan kalimat acak menjadi paragraf koheren",
        ],
      },
      {
        id: "pbm-03",
        category: "Perbaikan Gagasan (EYD V)",
        title: "Penggunaan huruf dan tanda baca",
        subTopics: [
          "Aturan huruf kapital, huruf miring, dan huruf tebal",
          "Penggunaan koma, titik dua, titik koma, tanda hubung, dan tanda pisah",
        ],
      },
      {
        id: "pbm-04",
        category: "Perbaikan Gagasan (EYD V)",
        title: "Penulisan kata baku, serapan, dan gabungan kata",
        subTopics: [
          "Penulisan kata baku sesuai KBBI dan penyerapan unsur asing",
          "Penulisan kata berimbuhan dan gabungan kata",
        ],
      },
      {
        id: "pbm-05",
        category: "Perbaikan Gagasan (EYD V)",
        title: "Konjungsi dan kalimat efektif",
        subTopics: [
          "Konjungsi intrakalimat, antarkalimat, dan korelatif",
          "Penyuntingan pleonasme, keparalelan bentuk, dan kelogisan kalimat",
        ],
      },
    ],
  },
  {
    id: "pk",
    code: "PK",
    name: "Pengetahuan Kuantitatif",
    group: "tps",
    questionCount: 20,
    durationSeconds: 20 * 60,
    averageSecondsPerQuestion: 60,
    topics: [
      {
        id: "pk-01",
        category: "Bilangan",
        title: "Sifat bilangan, eksponen, dan himpunan",
        subTopics: [
          "Sifat bilangan bulat, pecahan, KPK, FPB, dan keterbagian",
          "Eksponen, bentuk akar, dan rasio",
          "Operasi himpunan dan diagram Venn",
        ],
      },
      {
        id: "pk-02",
        category: "Aljabar dan Fungsi",
        title: "Persamaan, pertidaksamaan, dan fungsi",
        subTopics: [
          "Persamaan dan pertidaksamaan linear maupun kuadrat",
          "Sistem persamaan linear dua dan tiga variabel",
          "Fungsi komposisi, fungsi invers, dan operasi simbol khusus",
        ],
      },
      {
        id: "pk-03",
        category: "Aljabar dan Fungsi",
        title: "Barisan dan deret",
        subTopics: [
          "Barisan dan deret aritmatika",
          "Barisan dan deret geometri serta deret geometri tak hingga",
        ],
      },
      {
        id: "pk-04",
        category: "Geometri dan Pengukuran",
        title: "Geometri bidang dan ruang",
        subTopics: [
          "Hubungan sudut dan garis sejajar",
          "Sifat segitiga, teorema Pythagoras, kesebangunan, dan kekongruenan",
          "Luas dan keliling bangun datar",
          "Volume, luas permukaan bangun ruang, dan jarak titik ke garis atau bidang",
        ],
      },
      {
        id: "pk-05",
        category: "Statistika dan Peluang",
        title: "Statistika deskriptif dan kaidah pencacahan",
        subTopics: [
          "Mean, median, modus, jangkauan, dan kuartil",
          "Aturan perkalian, permutasi, kombinasi, dan peluang kejadian",
        ],
      },
      {
        id: "pk-06",
        category: "Format Khusus PK",
        title: "Kecukupan data dan analisis hubungan kuantitas",
        subTopics: [
          "Evaluasi kecukupan pernyataan (1) dan pernyataan (2)",
          "Perbandingan nilai kuantitas P dan Q",
        ],
      },
    ],
  },
  {
    id: "lbi",
    code: "LBI",
    name: "Literasi dalam Bahasa Indonesia",
    group: "literasi",
    questionCount: 30,
    durationSeconds: 42.5 * 60,
    averageSecondsPerQuestion: 85,
    topics: [
      {
        id: "lbi-01",
        category: "Teks Sastra dan Personal Inspiratif",
        title: "Analisis unsur intrinsik dan nilai sastra",
        subTopics: [
          "Menentukan tema, amanat, dan nilai moral, sosial, atau budaya dalam cerita",
          "Analisis penokohan, konflik, latar, dan makna ungkapan simbolik",
        ],
      },
      {
        id: "lbi-02",
        category: "Teks Eksplanatif",
        title: "Pemahaman fenomena dan istilah teknis",
        subTopics: [
          "Menentukan inti bacaan dan tahapan proses fenomena",
          "Menafsirkan makna istilah teknis berdasarkan konteks",
        ],
      },
      {
        id: "lbi-03",
        category: "Teks Ulasan dan Argumentatif",
        title: "Evaluasi argumen, fakta, dan inferensi",
        subTopics: [
          "Membedakan pernyataan fakta dan opini penulis",
          "Menguji relevansi data atau bukti terhadap klaim dalam bacaan",
          "Menarik simpulan atau inferensi yang paling meyakinkan",
        ],
      },
    ],
  },
  {
    id: "lbe",
    code: "LBE",
    name: "Literasi dalam Bahasa Inggris",
    group: "literasi",
    questionCount: 20,
    durationSeconds: 20 * 60,
    averageSecondsPerQuestion: 60,
    topics: [
      {
        id: "lbe-01",
        category: "Global Comprehension",
        title: "Main idea, topic, and text organization",
        subTopics: [
          "Identifying main idea and primary topic of a passage",
          "Analyzing paragraph transition and text organization",
        ],
      },
      {
        id: "lbe-02",
        category: "Detailed Comprehension",
        title: "Specific information and vocabulary in context",
        subTopics: [
          "Locating explicit facts and evaluating true or false statements",
          "Determining contextual meaning and pronoun references",
        ],
      },
      {
        id: "lbe-03",
        category: "Critical Reading",
        title: "Inference, author's attitude, and passage comparison",
        subTopics: [
          "Drawing logical inferences and implied meanings",
          "Identifying author's purpose, tone, and attitude",
          "Comparing viewpoints across two texts",
        ],
      },
    ],
  },
  {
    id: "pm",
    code: "PM",
    name: "Penalaran Matematika",
    group: "literasi",
    questionCount: 20,
    durationSeconds: 42.5 * 60,
    averageSecondsPerQuestion: 127.5,
    topics: [
      {
        id: "pm-01",
        category: "Bilangan Kontekstual",
        title: "Perbandingan dan aritmatika sosial",
        subTopics: [
          "Rasio, skala, dan proporsi senilai atau berbalik nilai",
          "Diskon bertingkat, bunga, pajak, keuntungan, dan bruto netto tara",
        ],
      },
      {
        id: "pm-02",
        category: "Aljabar dan Fungsi Terapan",
        title: "Pemodelan matematika dan optimasi",
        subTopics: [
          "Pemodelan soal cerita ke persamaan atau pertidaksamaan linear",
          "Fungsi linear terapan dan titik impas",
          "Fungsi kuadrat terapan dan barisan kontekstual",
        ],
      },
      {
        id: "pm-03",
        category: "Geometri dan Pengukuran Terapan",
        title: "Bangun gabungan, debit, kecepatan, dan trigonometri dasar",
        subTopics: [
          "Luas dan volume bangun gabungan dalam kehidupan nyata",
          "Debit air, kapasitas tangki, dan jarak waktu kecepatan",
          "Perbandingan trigonometri dasar dan koordinat",
        ],
      },
      {
        id: "pm-04",
        category: "Data dan Ketidakpastian",
        title: "Interpretasi grafik kompleks dan peluang studi kasus",
        subTopics: [
          "Membaca dan mengolah data dari grafik batang, garis, lingkaran, dan infografis",
          "Rata-rata gabungan, jangkauan data, peluang, dan frekuensi harapan",
        ],
      },
    ],
  },
];

export const SUBTEST_BY_ID: Readonly<Record<SubtestId, Subtest>> = Object.fromEntries(
  SUBTESTS.map((s) => [s.id, s]),
) as Record<SubtestId, Subtest>;

export const SUBTEST_IDS: readonly SubtestId[] = SUBTESTS.map((s) => s.id);

export const ALL_TOPICS: readonly Topic[] = SUBTESTS.flatMap((s) => s.topics);

export function findSubtest(id: string): Subtest | undefined {
  return SUBTEST_BY_ID[id as SubtestId];
}

export function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
