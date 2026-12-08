/**
 * Kontrak BYOK. Key tidak pernah menyentuh database.
 */

export interface AiSettings {
  /** Base URL penyedia, tanpa `/chat/completions`. */
  readonly baseUrl: string;
  /** Model bebas: tidak divalidasi terhadap allowlist mana pun. */
  readonly model: string;
  readonly temperature?: number;
  readonly maxTokens?: number;
}

export interface AiConnectionResult {
  readonly ok: boolean;
  readonly latencyMs: number | null;
  readonly status: number | null;
  readonly message: string;
  /** Jumlah model yang dilaporkan endpoint `/models`, bila tersedia. */
  readonly modelCount?: number;
  /** Metode yang berhasil: probe ringan ke `/models` atau satu token completion. */
  readonly probe?: "models" | "completion";
}

export interface ChatMessage {
  readonly role: "system" | "user" | "assistant";
  readonly content: string;
}

/**
 * Preset hanya mengisi field. Tidak ada pembatasan: model apa pun yang
 * kompatibel dengan format OpenAI Chat Completions boleh dipakai.
 */
export const AI_PRESETS: ReadonlyArray<{
  readonly label: string;
  readonly baseUrl: string;
  readonly model: string;
  readonly note: string;
}> = [
  {
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4.1-mini",
    note: "Butuh saldo API.",
  },
  {
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
    note: "Murah untuk tutor panjang.",
  },
  {
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "anthropic/claude-sonnet-4",
    note: "Satu key untuk banyak model.",
  },
  {
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
    note: "Latensi rendah.",
  },
  {
    label: "Google AI Studio",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.5-flash",
    note: "Kuota gratis terbatas.",
  },
  {
    label: "Mistral",
    baseUrl: "https://api.mistral.ai/v1",
    model: "mistral-large-latest",
    note: "Alternatif Eropa.",
  },
  {
    label: "Ollama lokal",
    baseUrl: "http://localhost:11434/v1",
    model: "llama3.1",
    note: "Jalan di mesinmu, tanpa biaya.",
  },
  {
    label: "LM Studio lokal",
    baseUrl: "http://localhost:1234/v1",
    model: "local-model",
    note: "Server lokal kompatibel OpenAI.",
  },
];

/** Buang garis miring akhir dan path completion bila user menempel URL lengkap. */
export function normalizeBaseUrl(raw: string): string {
  let url = raw.trim();
  if (!url) return "";
  url = url.replace(/\/+$/, "");
  url = url.replace(/\/chat\/completions$/i, "");
  return url;
}

interface ProviderErrorBody {
  error?: { message?: string; type?: string; code?: string };
  message?: string;
}

/** Terjemahkan status HTTP jadi kalimat yang bisa ditindaklanjuti. */
export function describeAiError(status: number, body?: string | null): string {
  let detail = "";
  if (body) {
    try {
      const parsed = JSON.parse(body) as ProviderErrorBody;
      detail = parsed.error?.message ?? parsed.message ?? "";
    } catch {
      detail = body.slice(0, 160);
    }
  }
  const base =
    status === 401 || status === 403
      ? "API key ditolak penyedia."
      : status === 404
        ? "Endpoint tidak ditemukan. Cek base URL, biasanya berakhiran /v1."
        : status === 429
          ? "Kena rate limit atau kuota habis."
          : status >= 500
            ? "Penyedia sedang gangguan."
            : `Penyedia menolak permintaan (HTTP ${status}).`;
  return detail ? `${base} ${detail}` : base;
}
