import {
  describeAiError,
  normalizeBaseUrl,
  type AiConnectionResult,
  type AiSettings,
  type ChatMessage,
} from "@snbt/shared";

export interface ProbeOptions {
  /** Batas waktu probe, default 8 detik. */
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

interface ModelsResponse {
  data?: Array<{ id?: string }>;
}

interface CompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

/**
 * Uji endpoint user dengan dua lapis probe:
 * 1. `GET /models` (murah, hampir semua penyedia OpenAI-compatible punya).
 * 2. Bila `/models` tidak tersedia, satu token completion sebagai bukti key hidup.
 */
export async function testConnection(
  settings: AiSettings,
  apiKey: string,
  options: ProbeOptions = {},
): Promise<AiConnectionResult> {
  const baseUrl = normalizeBaseUrl(settings.baseUrl);
  const model = settings.model.trim();
  if (!baseUrl) {
    return { ok: false, latencyMs: null, status: null, message: "Base URL masih kosong." };
  }
  if (!apiKey.trim()) {
    return { ok: false, latencyMs: null, status: null, message: "API key masih kosong." };
  }
  if (!model) {
    return { ok: false, latencyMs: null, status: null, message: "Nama model masih kosong." };
  }

  const doFetch = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();

  try {
    const modelsRes = await doFetch(`${baseUrl}/models`, {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
    });

    if (modelsRes.ok) {
      const payload = (await modelsRes.json().catch(() => ({}))) as ModelsResponse;
      const latencyMs = Math.round(performance.now() - startedAt);
      const count = payload.data?.length ?? 0;
      const known = payload.data?.some((m) => m.id === model) ?? false;
      return {
        ok: true,
        latencyMs,
        status: modelsRes.status,
        probe: "models",
        modelCount: count,
        message: known
          ? `Tersambung, model ${model} terdaftar di penyedia.`
          : count > 0
            ? `Tersambung. Penyedia melaporkan ${count} model; nama ${model} tidak ada di daftar, tetap dicoba saat dipakai.`
            : "Tersambung.",
      };
    }

    if (modelsRes.status === 401 || modelsRes.status === 403) {
      const body = await modelsRes.text().catch(() => "");
      return {
        ok: false,
        latencyMs: Math.round(performance.now() - startedAt),
        status: modelsRes.status,
        message: describeAiError(modelsRes.status, body),
      };
    }

    // `/models` tidak tersedia: buktikan dengan satu token completion.
    const completionRes = await doFetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "ping" }],
        max_tokens: 1,
        stream: false,
      }),
      signal: controller.signal,
    });

    const latencyMs = Math.round(performance.now() - startedAt);
    if (!completionRes.ok) {
      const body = await completionRes.text().catch(() => "");
      return {
        ok: false,
        latencyMs,
        status: completionRes.status,
        message: describeAiError(completionRes.status, body),
      };
    }
    await completionRes.json().catch(() => ({}) as CompletionResponse);
    return {
      ok: true,
      latencyMs,
      status: completionRes.status,
      probe: "completion",
      message: "Tersambung lewat uji satu token.",
    };
  } catch (error) {
    const latencyMs = Math.round(performance.now() - startedAt);
    const aborted = error instanceof DOMException && error.name === "AbortError";
    return {
      ok: false,
      latencyMs,
      status: null,
      message: aborted
        ? `Tidak ada balasan dalam ${Math.round(timeoutMs / 1000)} detik. Cek base URL dan jaringan.`
        : error instanceof Error
          ? `Gagal menghubungi penyedia: ${error.message}`
          : "Gagal menghubungi penyedia.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export interface StreamOptions {
  readonly signal?: AbortSignal;
  readonly onDelta?: (text: string) => void;
  readonly fetchImpl?: typeof fetch;
}

/** Baca satu blok `data:` SSE dan kembalikan potongan teksnya. */
export function parseSseChunk(raw: string): string | null {
  let out = "";
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;
    const payload = trimmed.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    try {
      const json = JSON.parse(payload) as {
        choices?: Array<{ delta?: { content?: string } }>;
      };
      out += json.choices?.[0]?.delta?.content ?? "";
    } catch {
      // Blok terpotong di tengah: biarkan pemanggil menggabungkan sisa buffer.
    }
  }
  return out || null;
}

/**
 * Konsumsi respons SSE penyedia dan panggil `onDelta` per potongan.
 * Mengembalikan teks penuh, supaya pemanggil bisa menyimpannya setelah selesai.
 */
export async function consumeSse(
  response: Response,
  options: StreamOptions = {},
): Promise<string> {
  if (!response.body) throw new Error("Respons tidak punya body.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    for (const block of blocks) {
      const delta = parseSseChunk(block);
      if (!delta) continue;
      full += delta;
      options.onDelta?.(delta);
    }
  }

  if (buffer.trim()) {
    const delta = parseSseChunk(buffer);
    if (delta) {
      full += delta;
      options.onDelta?.(delta);
    }
  }
  return full;
}

/** Panggil endpoint streaming. Dipakai di server dan di klien. */
export async function streamChat(
  settings: AiSettings,
  apiKey: string,
  messages: readonly ChatMessage[],
  options: StreamOptions = {},
): Promise<string> {
  const doFetch = options.fetchImpl ?? fetch;
  const baseUrl = normalizeBaseUrl(settings.baseUrl);
  const res = await doFetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      model: settings.model,
      messages,
      stream: true,
      temperature: settings.temperature ?? 0.6,
      max_tokens: settings.maxTokens ?? 2048,
    }),
    signal: options.signal,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(describeAiError(res.status, body));
  }
  return consumeSse(res, options);
}
