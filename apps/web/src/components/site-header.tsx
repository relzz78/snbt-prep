"use client";

import Link from "next/link";
import { useAiStatus } from "@/lib/ai/status";

const LABEL: Record<string, string> = {
  unconfigured: "ai belum disetel",
  configured: "ai siap, belum diuji",
  connected: "ai tersambung",
  checking: "menguji koneksi",
};

/**
 * Status AI di navbar. Warnanya satu-satunya sinyal hidup: ungu berarti siap,
 * abu berarti belum. Tanpa titik dekoratif.
 */
export function AiStatusChip() {
  const { status, latencyMs } = useAiStatus();
  const live = status === "connected";
  return (
    <Link
      href="/settings/ai"
      className={live ? "pill pill--on" : "pill"}
      aria-live="polite"
      title={
        live && latencyMs
          ? `Tersambung ke penyedia AI, ${latencyMs} milidetik`
          : "Buka pengaturan AI untuk memasang API key"
      }
    >
      {LABEL[status] ?? LABEL.unconfigured}
      {live && latencyMs ? <span className="num"> {latencyMs}ms</span> : null}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="masthead">
      <div className="container masthead__inner">
        <Link href="/" className="wordmark">
          <span className="wordmark__dot" aria-hidden="true" />
          snbt-prep
        </Link>
        <nav className="masthead__nav" aria-label="Navigasi utama">
          <Link href="/#subtes" className="masthead__link">
            tujuh subtes
          </Link>
          <Link href="/#byok" className="masthead__link">
            cara kerja
          </Link>
          <Link href="/settings/ai" className="masthead__link">
            pengaturan ai
          </Link>
          <AiStatusChip />
        </nav>
      </div>
    </header>
  );
}
