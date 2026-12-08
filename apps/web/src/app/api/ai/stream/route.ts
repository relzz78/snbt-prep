import type { AiSettings, ChatMessage } from "@snbt/shared";

interface StreamBody {
  baseUrl?: unknown;
  apiKey?: unknown;
  model?: unknown;
  messages?: unknown;
  temperature?: unknown;
  maxTokens?: unknown;
  system?: unknown;
}

const TIMEOUT_MS = 60_000;

function isMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const m = value as { role?: unknown; content?: unknown };
  return (
    (m.role === "user" || m.role === "assistant" || m.role === "system") &&
    typeof m.content === "string"
  );
}

/**
 * Penerus SSE. Key datang per-request dari klien (BYOK) lalu diteruskan ke
 * penyedia user; tidak ditulis ke log, disk, atau database.
 */
export async function POST(request: Request): Promise<Response> {
  let body: StreamBody;
  try {
    body = (await request.json()) as StreamBody;
  } catch {
    return new Response("Body bukan JSON.", { status: 400 });
  }

  const baseUrl = typeof body.baseUrl === "string" ? body.baseUrl.trim() : "";
  const apiKey = typeof body.apiKey === "string" ? body.apiKey : "";
  const model = typeof body.model === "string" ? body.model.trim() : "";
  const system = typeof body.system === "string" ? body.system : "";
  const messages = Array.isArray(body.messages) ? body.messages.filter(isMessage) : [];

  if (!baseUrl || !apiKey || !model) {
    return new Response("Base URL, API key, dan model wajib diisi.", { status: 400 });
  }
  if (messages.length === 0) {
    return new Response("Tidak ada pesan untuk dikirim.", { status: 400 });
  }

  const settings: AiSettings = {
    baseUrl,
    model,
    temperature: typeof body.temperature === "number" ? body.temperature : 0.6,
    maxTokens: typeof body.maxTokens === "number" ? body.maxTokens : 2048,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  request.signal.addEventListener("abort", () => controller.abort(), { once: true });

  const upstreamBody = {
    model: settings.model,
    stream: true,
    temperature: settings.temperature,
    max_tokens: settings.maxTokens,
    messages: [
      ...(system ? [{ role: "system" as const, content: system }] : []),
      ...messages,
    ],
  };

  try {
    const upstream = await fetch(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(upstreamBody),
      signal: controller.signal,
    });

    if (!upstream.ok || !upstream.body) {
      const text = await upstream.text().catch(() => "");
      return new Response(text || "Penyedia menolak permintaan.", {
        status: upstream.status === 0 ? 502 : upstream.status,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return new Response(
      aborted ? "Permintaan dihentikan karena melewati batas waktu." : "Gagal menghubungi penyedia.",
      { status: 504 },
    );
  } finally {
    clearTimeout(timer);
  }
}
