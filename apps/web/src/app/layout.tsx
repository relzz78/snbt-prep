import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "snbt-prep · belajar dan simulasi UTBK-SNBT",
  description:
    "Platform belajar dan simulasi UTBK-SNBT terbuka: tujuh subtes resmi, tryout dengan waktu terkunci, penilaian IRT, dan tutor AI memakai API key milikmu sendiri.",
  applicationName: "snbt-prep",
  authors: [{ name: "snbt-prep contributors" }],
  other: { license: "MIT" },
  openGraph: {
    title: "snbt-prep",
    description:
      "Belajar, latihan, dan simulasi UTBK-SNBT dengan AI yang memakai key milikmu sendiri.",
    type: "website",
    locale: "id_ID",
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
