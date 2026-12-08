import { NextResponse } from "next/server";
import { testConnection } from "@snbt/ai-client";
import type { AiSettings } from "@snbt/shared";

interface Body {
  baseUrl?: unknown;
  apiKey?: unknown;
  model?: unknown;
}

/**
 * Probe koneksi BYOK. Key lewat per-request dan tidak pernah disimpan,
 * dicatat, atau dikirim ke mana pun selain endpoint penyedia milik user.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, message: "Body bukan JSON." }, { status: 400 });
  }

  const baseUrl = typeof body.baseUrl === "string" ? body.baseUrl : "";
  const apiKey = typeof body.apiKey === "string" ? body.apiKey : "";
  const model = typeof body.model === "string" ? body.model : "";

  if (!baseUrl || !apiKey || !model) {
    return NextResponse.json(
      { ok: false, message: "Base URL, API key, dan model wajib diisi." },
      { status: 400 },
    );
  }

  const settings: AiSettings = { baseUrl, model, temperature: 0, maxTokens: 1 };
  const result = await testConnection(settings, apiKey);
  return NextResponse.json(result, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
