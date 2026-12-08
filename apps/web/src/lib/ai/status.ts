"use client";

import { useCallback, useEffect, useState } from "react";
import type { AiConnectionResult } from "@snbt/shared";
import {
  hasStoredKey,
  loadApiKey,
  markVerified,
  readConfig,
} from "@/lib/ai/keystore";

export type AiStatus = "unconfigured" | "configured" | "connected" | "checking";

export interface AiStatusState {
  readonly status: AiStatus;
  readonly latencyMs: number | null;
  readonly message: string | null;
}

const EVENT = "snbt:ai-status-changed";

let cached: AiStatusState = { status: "unconfigured", latencyMs: null, message: null };

function computeInitial(): AiStatusState {
  if (typeof window === "undefined") return cached;
  const config = readConfig();
  const ready = Boolean(config.baseUrl && config.model && hasStoredKey());
  if (!ready) return { status: "unconfigured", latencyMs: null, message: null };
  if (config.lastVerifiedAt) {
    return { status: "connected", latencyMs: null, message: null };
  }
  return { status: "configured", latencyMs: null, message: null };
}

export function notifyAiStatus(next: AiStatusState): void {
  cached = next;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<AiStatusState>(EVENT, { detail: next }));
  }
}

/** Baca status AI di komponen mana pun: navbar, panel, guard fitur. */
export function useAiStatus(): AiStatusState {
  const [state, setState] = useState<AiStatusState>(cached);

  useEffect(() => {
    const initial = computeInitial();
    cached = initial;
    setState(initial);
    const handler = (event: Event) => {
      setState((event as CustomEvent<AiStatusState>).detail);
    };
    window.addEventListener(EVENT, handler);
    return () => window.removeEventListener(EVENT, handler);
  }, []);

  return state;
}

/** Jalankan probe lewat Route Handler dan perbarui status global. */
export function useAiProbe() {
  const [result, setResult] = useState<AiConnectionResult | null>(null);
  const [pending, setPending] = useState(false);

  const probe = useCallback(
    async (input: { baseUrl: string; model: string; apiKey?: string }) => {
      setPending(true);
      notifyAiStatus({ status: "checking", latencyMs: null, message: null });
      try {
        const apiKey = input.apiKey ?? (await loadApiKey()) ?? "";
        const res = await fetch("/api/ai/test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ baseUrl: input.baseUrl, model: input.model, apiKey }),
        });
        const data = (await res.json()) as AiConnectionResult;
        setResult(data);
        if (data.ok) markVerified();
        notifyAiStatus({
          status: data.ok ? "connected" : "configured",
          latencyMs: data.latencyMs,
          message: data.message,
        });
        return data;
      } catch (error) {
        const fallback: AiConnectionResult = {
          ok: false,
          latencyMs: null,
          status: null,
          message:
            error instanceof Error
              ? `Tidak bisa menghubungi server sendiri: ${error.message}`
              : "Tidak bisa menghubungi server sendiri.",
        };
        setResult(fallback);
        notifyAiStatus({ status: "configured", latencyMs: null, message: fallback.message });
        return fallback;
      } finally {
        setPending(false);
      }
    },
    [],
  );

  return { probe, pending, result, reset: () => setResult(null) };
}
