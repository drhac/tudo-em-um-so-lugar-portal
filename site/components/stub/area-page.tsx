import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { absoluteUrl } from "@/lib/site";
import { getArea } from "@/lib/subjects";
import { AreaStub } from "./area-stub";

export function buildAreaMetadata(areaId: string): Metadata {
  const area = getArea(areaId);
  if (!area) return { robots: { index: false, follow: true } };

  const title = `${area.label} — Tudo em um só lugar`;
  const description = `${area.tagline} Matérias de ${area.label} do ensino médio no painel Tudo em um só lugar.`;

  return {
    title: area.label,
    description,
    alternates: { canonical: `/${area.id}/` },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: "Tudo em um só lugar",
      title,
      description,
      url: absoluteUrl(`/${area.id}/`),
      images: [
        {
          url: "/og/home.png",
          width: 1200,
          height: 630,
          alt: `Painel com as matérias de ${area.label} do ensino médio`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/home.png"],
    },
  };
}

export function AreaPage({ areaId }: { areaId: string }) {
  const area = getArea(areaId);
  if (!area) notFound();

  return (
    <Suspense
      fallback={
        <div data-area={area.id} className="container-page py-16 md:py-24">
          <div className="max-w-[48rem]">
            <p className="text-label uppercase text-text-muted">{area.label}</p>
            <h1 className="mt-4 font-display text-display text-text">{area.label}</h1>
            <p className="mt-4 text-lead text-text-soft">{area.tagline}</p>
          </div>
        </div>
      }
    >
      <AreaStub area={area} />
    </Suspense>
  );
}
