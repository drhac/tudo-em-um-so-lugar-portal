"use client";

import { useState, type ReactNode } from "react";
import { ExternalLink, Globe2, Image as ImageIcon, Landmark, Palette } from "lucide-react";

import { VERIFIED_MEDIA_CATALOG, type VerifiedMediaPlate } from "./verified-media-catalog";

export type MediaPlateId = keyof typeof VERIFIED_MEDIA_CATALOG;

const KIND_STYLE: Record<
  VerifiedMediaPlate["kind"],
  { label: string; accent: string; border: string; badgeBg: string; icon: "historia" | "geografia" | "artes" }
> = {
  historia: {
    label: "Estrutura & Fonte Histórica",
    accent: "text-[#c4b5fd]",
    border: "border-violet-400/35",
    badgeBg: "bg-violet-500/15",
    icon: "historia",
  },
  geografia: {
    label: "Registro Geográfico & Paisagem",
    accent: "text-[#bae6fd]",
    border: "border-sky-400/35",
    badgeBg: "bg-sky-500/15",
    icon: "geografia",
  },
  artes: {
    label: "Obra & Estrutura Artística",
    accent: "text-[#fde68a]",
    border: "border-amber-400/35",
    badgeBg: "bg-amber-500/15",
    icon: "artes",
  },
};

export function HistoricalGeoArtPlate({
  plateId,
  className = "",
}: {
  plateId: string;
  className?: string;
}): ReactNode {
  const plate = VERIFIED_MEDIA_CATALOG[plateId];
  const [imgFailed, setImgFailed] = useState(false);

  if (!plate) return null;
  const style = KIND_STYLE[plate.kind];
  const showImage = Boolean(plate.imageUrl) && !imgFailed;

  return (
    <figure
      className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border ${style.border} bg-[#0b1220] shadow-card ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${style.accent}`}>
            {style.icon === "historia" ? (
              <Landmark size={13} aria-hidden="true" />
            ) : style.icon === "geografia" ? (
              <Globe2 size={13} aria-hidden="true" />
            ) : (
              <Palette size={13} aria-hidden="true" />
            )}
            {style.label}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">
            {plate.title}
          </h4>
          <p className="mt-0.5 text-xs text-slate-300">{plate.subtitle}</p>
        </div>
      </div>

      {showImage ? (
        <div className="relative flex items-center justify-center bg-[#060a13] px-2 py-2 sm:px-4 sm:py-3">
          <img
            src={plate.imageUrl}
            alt={plate.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`max-h-[24rem] w-full rounded-xl ${
              plate.kind === "artes" ? "object-contain" : "object-cover"
            }`}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0f172a] via-[#131f36] to-[#0b1220] px-6 py-10 text-center">
          <span className={`grid h-11 w-11 place-items-center rounded-xl border ${style.border} ${style.badgeBg} ${style.accent}`}>
            <ImageIcon size={20} aria-hidden="true" />
          </span>
          <p className="font-display text-sm font-semibold text-white">{plate.title}</p>
          <p className="max-w-md text-xs text-slate-300">{plate.subtitle}</p>
        </div>
      )}

      <figcaption className="space-y-2.5 border-t border-white/10 px-4 py-3.5 sm:px-5">
        <div>
          <p className={`text-[11px] font-semibold uppercase tracking-[0.06em] ${style.accent}`}>
            O que observar nesta imagem
          </p>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-200">
            {plate.visualKeyPoints.map((pt) => (
              <li key={pt} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/50" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-slate-400">
          <span className="truncate">{plate.credit}</span>
          <a
            href={plate.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-slate-300 underline decoration-white/30 underline-offset-2 hover:text-white"
          >
            Fonte Wikimedia Commons
            <ExternalLink size={11} aria-hidden="true" />
          </a>
        </div>
      </figcaption>
    </figure>
  );
}
