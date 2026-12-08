import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { AiPanel } from "@/components/ai/ai-panel";

export const metadata: Metadata = {
  title: "pengaturan ai · snbt-prep",
  description:
    "Pasang penyedia AI sendiri: base URL, API key, dan nama model. Key disimpan terenkripsi di browser.",
};

export default function AiSettingsPage() {
  return (
    <div className="shell">
      <SiteHeader />
      <main id="main" className="section">
        <div className="container settings">
          <div className="settings__intro">
            <p className="settings__crumb">
              <Link href="/">beranda</Link> / pengaturan ai
            </p>
            <h1 className="settings__title">bawa key-mu sendiri</h1>
            <p className="lead">
              snbt-prep tidak menyediakan API key terpusat. Semua fitur AI memakai penyedia
              pilihanmu, dengan model apa pun yang berbicara format OpenAI Chat Completions.
            </p>
          </div>
          <AiPanel variant="page" />
        </div>
      </main>
    </div>
  );
}
