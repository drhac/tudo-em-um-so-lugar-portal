import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { CommandPalette } from "@/components/layout/command-palette";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SiteAnnouncementBanner } from "@/components/layout/site-announcement-banner";
import { StudyRewardToast } from "@/components/layout/study-reward-toast";
import { READING_THEME_BOOT_SCRIPT } from "@/lib/reading-preferences";
import { SITE_URL } from "@/lib/site";
import "katex/dist/katex.min.css";
import "./globals.css";

const fraunces = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff2",
      weight: "600",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-fraunces",
});

const inter = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tudo em um só lugar — Matérias do Ensino Médio",
    template: "%s — Tudo em um só lugar",
  },
  description:
    "Acesse todas as matérias do ensino médio em um só painel: Humanas, Exatas, Naturezas e Outros. Busque, filtre e comece a estudar.",
  authors: [{ name: "Gabriel Ruiz" }],
  creator: "Gabriel Ruiz",
  publisher: "Gabriel Ruiz",
  keywords: [
    "matérias do ensino médio",
    "estudar ensino médio",
    "humanas",
    "exatas",
    "naturezas",
    "resumo escolar",
    "painel de estudos",
    "conteúdo ensino médio",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Tudo em um só lugar",
    title: "Tudo em um só lugar — Matérias do Ensino Médio",
    description:
      "Todas as matérias do ensino médio em um painel: Humanas, Exatas, Naturezas e Outros.",
    url: "/",
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: "Painel com as matérias do ensino médio agrupadas por área",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tudo em um só lugar — Matérias do Ensino Médio",
    description:
      "Todas as matérias do ensino médio em um painel: Humanas, Exatas, Naturezas e Outros.",
    images: ["/og/home.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0D12",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${fraunces.variable} ${inter.variable}`}>
      <body className="flex min-h-dvh flex-col bg-bg font-sans text-text antialiased">
        <script dangerouslySetInnerHTML={{ __html: READING_THEME_BOOT_SCRIPT }} />
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <Header />
        <SiteAnnouncementBanner />
        <CommandPalette />
        <StudyRewardToast />
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

