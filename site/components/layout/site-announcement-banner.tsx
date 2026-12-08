"use client";

import { useEffect, useState, type ReactNode } from "react";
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
  updatedAt?: string;
};

const DISMISSED_STORAGE_KEY = "omega_dismissed_announcements_v1";
const DISMISSED_COOKIE_NAME = "omega_ann_dismissed";
const MAX_STORED_IDS = 30;

function hashAnnouncementId(data: PublicAnnouncement): string {
  const raw = [
    data.updatedAt || "",
    data.tone || "info",
    (data.title || "").trim(),
    (data.message || "").trim(),
    (data.href || "").trim(),
  ].join("|");
  // Fast deterministic 32-bit FNV-1a hex fingerprint
  let h = 0x811c9dc5;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `ann_${(h >>> 0).toString(16).padStart(8, "0")}`;
}

function readDismissedIds(): Set<string> {
  const ids = new Set<string>();
  if (typeof window === "undefined") return ids;

  try {
    const raw = window.localStorage.getItem(DISMISSED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item) ids.add(item);
        }
      }
    }
  } catch {
    // localStorage unavailable (private browsing restrictions)
  }

  try {
    const match = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${DISMISSED_COOKIE_NAME}=`));
    if (match) {
      const val = decodeURIComponent(match.slice(DISMISSED_COOKIE_NAME.length + 1));
      for (const id of val.split(",")) {
        if (id) ids.add(id);
      }
    }
  } catch {
    // ignore cookie errors
  }

  return ids;
}

function persistDismissedId(id: string): void {
  if (typeof window === "undefined" || !id) return;
  const ids = readDismissedIds();
  ids.add(id);
  const recent = Array.from(ids).slice(-MAX_STORED_IDS);

  try {
    window.localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(recent));
  } catch {
    // ignore storage quota errors
  }

  try {
    const cookieVal = encodeURIComponent(recent.slice(-12).join(","));
    const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${DISMISSED_COOKIE_NAME}=${cookieVal}; Max-Age=31536000; Path=/; SameSite=Lax${secureFlag}`;
  } catch {
    // ignore cookie errors
  }
}

export function SiteAnnouncementBanner(): ReactNode {
  const pathname = usePathname();
  const [banner, setBanner] = useState<PublicAnnouncement | null>(null);
  const [dismissedId, setDismissedId] = useState<string>("");

  useEffect(() => {
    let active = true;
    fetch("/api/public/announcement", { cache: "default" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicAnnouncement | null) => {
        if (!active || !data?.active) return;
        const id = hashAnnouncementId(data);
        // Check device persistence BEFORE rendering so seen/dismissed notices never flash on reload
        if (readDismissedIds().has(id)) {
          setDismissedId(id);
          return;
        }
        // Mark as shown on this device immediately so each announcement appears only once even across reloads
        persistDismissedId(id);
        setBanner(data);
      })
      .catch(() => {
        // Silent in offline or local dev environments
      });

    const onStorage = (e: StorageEvent) => {
      if (e.key === DISMISSED_STORAGE_KEY) {
        setBanner((current) => {
          if (!current) return null;
          const id = hashAnnouncementId(current);
          return readDismissedIds().has(id) ? null : current;
        });
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      active = false;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  if (pathname?.startsWith("/admin")) return null;
  if (!banner?.active) return null;

  const currentId = hashAnnouncementId(banner);
  if (dismissedId === currentId) return null;

  const toneStyles =
    banner.tone === "warning"
      ? "border-outros/45 bg-outros/14 text-text"
      : banner.tone === "success"
        ? "border-naturezas/45 bg-naturezas/14 text-text"
        : "border-exatas/45 bg-exatas/14 text-text";

  const iconColor =
    banner.tone === "warning"
      ? "text-outros"
      : banner.tone === "success"
        ? "text-naturezas"
        : "text-exatas";

  const Icon =
    banner.tone === "warning"
      ? AlertTriangle
      : banner.tone === "success"
        ? CheckCircle2
        : Info;

  const isExternal = Boolean(banner.href && /^https?:\/\//i.test(banner.href));

  const handleDismiss = () => {
    persistDismissedId(currentId);
    setDismissedId(currentId);
    setBanner(null);
  };

  return (
    <div role="region" aria-label="Aviso do portal" className={`border-b ${toneStyles}`}>
      <div className="container-page flex items-center justify-between gap-3 py-2 text-xs sm:text-[13px]">
        <div className="flex min-w-0 items-center gap-2">
          <Icon size={14} aria-hidden="true" className={`shrink-0 ${iconColor}`} />
          <p className="truncate sm:whitespace-normal">
            {banner.title ? <strong className="font-semibold">{banner.title}</strong> : null}
            {banner.title && banner.message ? " · " : null}
            {banner.message ? <span className="text-text-soft">{banner.message}</span> : null}
          </p>
          {banner.href ? (
            isExternal ? (
              <a
                href={banner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line-strong bg-surface/60 px-2.5 py-0.5 text-[11px] font-semibold text-text transition-opacity hover:opacity-80"
              >
                {banner.ctaLabel || "Ver"}
                <ArrowUpRight size={11} aria-hidden="true" />
              </a>
            ) : (
              <Link
                href={banner.href}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line-strong bg-surface/60 px-2.5 py-0.5 text-[11px] font-semibold text-text transition-opacity hover:opacity-80"
              >
                {banner.ctaLabel || "Acessar"}
                <ArrowUpRight size={11} aria-hidden="true" />
              </Link>
            )
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Fechar aviso"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-text-soft transition-colors hover:bg-surface-2 hover:text-text"
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
