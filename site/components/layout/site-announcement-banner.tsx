"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Info, X } from "lucide-react";

type PublicAnnouncement = {
  active: boolean;
  tone?: "info" | "success" | "warning";
  title?: string;
  message?: string;
  href?: string;
  ctaLabel?: string;
};

export function SiteAnnouncementBanner() {
  const pathname = usePathname();
  const [banner, setBanner] = useState<PublicAnnouncement | null>(null);
  const [dismissedKey, setDismissedKey] = useState<string>("");

  useEffect(() => {
    let active = true;
    fetch("/api/public/announcement", { cache: "default" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicAnnouncement | null) => {
        if (!active || !data?.active) return;
        setBanner(data);
      })
      .catch(() => {
        // Silent in offline or local dev environments
      });
    return () => {
      active = false;
    };
  }, []);

  if (pathname?.startsWith("/admin")) return null;
  if (!banner?.active) return null;

  const key = `${banner.tone}|${banner.title}|${banner.message}`;
  if (dismissedKey === key) return null;

  const toneStyles =
    banner.tone === "warning"
      ? "border-outros/40 bg-outros/12 text-[#FDE68A]"
      : banner.tone === "success"
        ? "border-naturezas/40 bg-naturezas/12 text-[#A7F3D0]"
        : "border-exatas/40 bg-exatas/12 text-[#BAE6FD]";

  const Icon =
    banner.tone === "warning"
      ? AlertTriangle
      : banner.tone === "success"
        ? CheckCircle2
        : Info;

  const isExternal = Boolean(banner.href && /^https?:\/\//i.test(banner.href));

  return (
    <div role="region" aria-label="Aviso do portal" className={`border-b ${toneStyles}`}>
      <div className="container-page flex items-center justify-between gap-3 py-2 text-xs sm:text-[13px]">
        <div className="flex min-w-0 items-center gap-2">
          <Icon size={14} aria-hidden="true" className="shrink-0" />
          <p className="truncate sm:whitespace-normal">
            {banner.title ? <strong className="font-semibold">{banner.title}</strong> : null}
            {banner.title && banner.message ? " · " : null}
            {banner.message ? <span className="opacity-90">{banner.message}</span> : null}
          </p>
          {banner.href ? (
            isExternal ? (
              <a
                href={banner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-current/35 px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-80"
              >
                {banner.ctaLabel || "Ver"}
                <ArrowUpRight size={11} aria-hidden="true" />
              </a>
            ) : (
              <Link
                href={banner.href}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-current/35 px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-80"
              >
                {banner.ctaLabel || "Acessar"}
                <ArrowUpRight size={11} aria-hidden="true" />
              </Link>
            )
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setDismissedKey(key)}
          aria-label="Fechar aviso"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10"
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
