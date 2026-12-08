"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AI_PRESETS,
  normalizeBaseUrl,
  type AiConnectionResult,
} from "@snbt/shared";
import {
  forgetAll,
  hasStoredKey,
  loadApiKey,
  readConfig,
  saveApiKey,
  saveConfig,
} from "@/lib/ai/keystore";
import { notifyAiStatus, useAiProbe, useAiStatus } from "@/lib/ai/status";

type Variant = "hero" | "page";

interface Props {
  readonly variant?: Variant;
}

type Feedback =
  | { kind: "idle" }
  | { kind: "saved" }
  | { kind: "error"; text: string }
  | { kind: "probe"; result: AiConnectionResult };

export function AiPanel({ variant = "page" }: Props) {
  const stored = useMemo(() => readConfig(), []);
  const { status } = useAiStatus();
  const { probe, pending } = useAiProbe();

  const [baseUrl, setBaseUrl] = useState(stored.baseUrl || AI_PRESETS[1]?.baseUrl || "");
  const [model, setModel] = useState(stored.model || AI_PRESETS[1]?.model || "");
  const [apiKey, setApiKey] = useState("");
  const [temperature, setTemperature] = useState(String(stored.temperature));
  const [maxTokens, setMaxTokens] = useState(String(stored.maxTokens));
  const [keyStored, setKeyStored] = useState(stored.hasKey);
  const [advanced, setAdvanced] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>({ kind: "idle" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setKeyStored(hasStoredKey());
  }, []);

  const modelText = model.trim();
  const effectiveBaseUrl = normalizeBaseUrl(baseUrl);
  const complete = Boolean(effectiveBaseUrl && modelText);

  async function persist(showSaved: boolean): Promise<boolean> {
    setSaving(true);
    try {
      saveConfig({
        baseUrl: effectiveBaseUrl,
        model: modelText,
        temperature: clamp(Number.parseFloat(temperature) || 0.6, 0, 2),
        maxTokens: Math.round(clamp(Number.parseInt(maxTokens, 10) || 2048, 128, 16384)),
      });
      if (apiKey.trim()) {
        await saveApiKey(apiKey.trim());
        setKeyStored(true);
        setApiKey("");
      }
      const cfg = readConfig();
      const ready = Boolean(cfg.baseUrl && cfg.model && hasStoredKey());
      notifyAiStatus({
        status: cfg.lastVerifiedAt ? "connected" : ready ? "configured" : "unconfigured",
        latencyMs: null,
        message: null,
      });
      if (showSaved) setFeedback({ kind: "saved" });
      return true;
    } catch (error) {
      setFeedback({
        kind: "error",
        text:
          error instanceof Error
            ? `Gagal menyimpan: ${error.message}`
            : "Gagal menyimpan konfigurasi.",
      });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    if (!complete) {
      setFeedback({ kind: "error", text: "Isi base URL dan nama model dulu." });
      return;
    }
    const typed = apiKey.trim();
    if (!typed && !keyStored) {
      setFeedback({ kind: "error", text: "API key belum ada. Tempel dulu di kolom key." });
      return;
    }
    const ok = await persist(false);
    if (!ok) return;
    const result = await probe({
      baseUrl: effectiveBaseUrl,
      model: modelText,
      apiKey: typed || (await loadApiKey()) || "",
    });
    setFeedback({ kind: "probe", result });
  }

  function handleForget() {
    forgetAll();
    setApiKey("");
    setKeyStored(false);
    setBaseUrl(AI_PRESETS[1]?.baseUrl ?? "");
    setModel(AI_PRESETS[1]?.model ?? "");
    setFeedback({ kind: "idle" });
    notifyAiStatus({ status: "unconfigured", latencyMs: null, message: null });
  }

  const hero = variant === "hero";
  const compact = hero;

  return (
    <form
      className={hero ? "ai-panel ai-panel--hero" : "ai-panel"}
      aria-labelledby={`ai-panel-title-${variant}`}
      onSubmit={(event) => {
        event.preventDefault();
        void handleTest();
      }}
    >
      <div className="ai-panel__head">
        <h2 id={`ai-panel-title-${variant}`} className="ai-panel__title">
          {hero ? "pasang ai dalam satu menit" : "pengaturan ai"}
        </h2>
        <span className={status === "connected" ? "pill pill--on" : "pill"} aria-live="polite">
          {status === "connected"
            ? "tersambung"
            : status === "checking"
              ? "menguji"
              : keyStored
                ? "key tersimpan"
                : "belum diisi"}
        </span>
      </div>

      <div className="ai-panel__presets" role="group" aria-label="Preset penyedia">
        {AI_PRESETS.map((preset) => {
          const active = normalizeBaseUrl(preset.baseUrl) === effectiveBaseUrl;
          return (
            <button
              key={preset.label}
              type="button"
              className={active ? "chip chip--on" : "chip"}
              aria-pressed={active}
              onClick={() => {
                setBaseUrl(preset.baseUrl);
                if (!model.trim() || model === stored.model) setModel(preset.model);
                setFeedback({ kind: "idle" });
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="field">
        <label htmlFor={`base-url-${variant}`}>base url</label>
        <input
          id={`base-url-${variant}`}
          name="baseUrl"
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://api.openai.com/v1"
          value={baseUrl}
          onChange={(event) => setBaseUrl(event.target.value)}
          required
        />
        {compact ? null : (
          <p className="field__hint">
            Alamat penyedia sebelum <code>/chat/completions</code>. Ollama lokal:
            <code> http://localhost:11434/v1</code>
          </p>
        )}
      </div>
      <div className="field">
        <label htmlFor={`api-key-${variant}`}>api key</label>
        <input
          id={`api-key-${variant}`}
          name="apiKey"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder={keyStored ? "sudah tersimpan, isi untuk mengganti" : "sk-..."}
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
        />
        {compact ? null : (
          <p className="field__hint">
            Dienkripsi AES-GCM di browser ini. Tidak dikirim ke database snbt-prep.
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor={`model-${variant}`}>nama model</label>
        <input
          id={`model-${variant}`}
          name="model"
          type="text"
          autoComplete="off"
          spellCheck={false}
          list={`model-presets-${variant}`}
          placeholder="deepseek-chat"
          value={model}
          onChange={(event) => setModel(event.target.value)}
          required
        />
        <datalist id={`model-presets-${variant}`}>
          {AI_PRESETS.map((preset) => (
            <option key={preset.label} value={preset.model} />
          ))}
        </datalist>
        {compact ? null : (
          <p className="field__hint">
            Teks bebas. Model apa pun yang kompatibel dengan format OpenAI boleh dipakai.
          </p>
        )}
      </div>

      <button
        type="button"
        className="ai-panel__advanced"
        aria-expanded={advanced}
        onClick={() => setAdvanced((value) => !value)}
      >
        {advanced ? "sembunyikan parameter" : "parameter lanjutan"}
      </button>

      {advanced ? (
        <div className="ai-panel__params">
          <div className="field">
            <label htmlFor={`temperature-${variant}`}>temperature</label>
            <input
              id={`temperature-${variant}`}
              name="temperature"
              type="number"
              step="0.1"
              min="0"
              max="2"
              value={temperature}
              onChange={(event) => setTemperature(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor={`max-tokens-${variant}`}>max tokens</label>
            <input
              id={`max-tokens-${variant}`}
              name="maxTokens"
              type="number"
              step="128"
              min="128"
              max="16384"
              value={maxTokens}
              onChange={(event) => setMaxTokens(event.target.value)}
            />
          </div>
        </div>
      ) : null}

      <div className="ai-panel__actions">
        <button type="submit" className="btn btn--primary" disabled={pending || saving || !complete}>
          {pending ? "menguji..." : "uji koneksi"}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={saving || pending || !complete}
          onClick={() => void persist(true)}
        >
          simpan
        </button>
        {keyStored ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={handleForget}>
            lupakan key
          </button>
        ) : null}
      </div>

      <FeedbackLine feedback={feedback} pending={pending} compact={compact} />

      {hero ? null : (
        <div className="ai-panel__notice">
          <h3>yang perlu kamu tahu</h3>
          <ul>
            <li>
              Key tidak pernah disimpan di database. Saat dipakai, key melewati Route Handler
              snbt-prep sekali jalan lalu diteruskan ke penyedia pilihanmu.
            </li>
            <li>
              Kalau kamu tidak mau key menyentuh server aplikasi, jalankan snbt-prep sendiri di
              mesinmu dengan <code>pnpm dev</code>.
            </li>
            <li>
              Hapus key kapan saja lewat tombol lupakan key. Ciphertext di localStorage ikut
              terhapus.
            </li>
            <li>
              Belum punya key? Buka <a href="https://openrouter.ai/keys">OpenRouter</a> atau
              jalankan <a href="https://ollama.com">Ollama</a> di mesinmu.
            </li>
          </ul>
        </div>
      )}
    </form>
  );
}

function FeedbackLine({
  feedback,
  pending,
  compact,
}: {
  feedback: Feedback;
  pending: boolean;
  compact: boolean;
}) {
  if (pending) {
    return (
      <p className="feedback feedback--pending" role="status">
        Menguji endpoint penyedia…
      </p>
    );
  }
  if (feedback.kind === "saved") {
    return (
      <p className="feedback feedback--ok" role="status">
        Konfigurasi tersimpan di browser ini.
      </p>
    );
  }
  if (feedback.kind === "error") {
    return (
      <p className="feedback feedback--error" role="alert">
        {feedback.text}
      </p>
    );
  }
  if (feedback.kind === "probe") {
    const { result } = feedback;
    return (
      <p
        className={result.ok ? "feedback feedback--ok" : "feedback feedback--error"}
        role={result.ok ? "status" : "alert"}
      >
        <strong>{result.ok ? "Tersambung" : "Gagal"}</strong>
        {result.latencyMs !== null ? (
          <span className="num feedback__latency"> {result.latencyMs}ms</span>
        ) : null}
        <span className="feedback__text">{result.message}</span>
      </p>
    );
  }
  return (
    <p className="feedback feedback--idle" role="status">
      {compact
        ? "Isi tiga kolom, lalu uji koneksi."
        : "Isi tiga kolom lalu uji koneksi. Status tersimpan hanya di browser ini."}
    </p>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
