import type { Metadata } from "next";

import { HeroDashboard } from "@/components/hub/hero-dashboard";
import { Hub } from "@/components/hub/hub";
import { INTRO_BOOT_SCRIPT } from "@/components/intro/boot";
import { IntroOverlay } from "@/components/intro/intro-overlay";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Tudo em um só lugar",
  url: absoluteUrl("/"),
  inLanguage: "pt-BR",
  description:
    "Painel de estudos com as matérias do ensino médio: Humanas, Exatas, Naturezas e Outros.",
};

export default function HomePage() {
  return (
    <>
      {/* Executa antes da pintura: esconde o painel sem "piscar" atrás da intro. */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
      <IntroOverlay />
      <HeroDashboard />
      <Hub />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
