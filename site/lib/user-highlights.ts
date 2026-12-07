"use client";

import { useCallback, useEffect, useState } from "react";

import { normalizeStudyPath } from "./study-progress";

export type HighlightColor = "yellow" | "green" | "purple";

export type UserHighlight = {
  id: string;
  href: string;
  subjectName: string;
  topicTitle: string;
  pageIndex: number;
  quote: string;
  color: HighlightColor;
  createdAt: number;
};

const HIGHLIGHTS_STORAGE_KEY = "tudo-em-um:highlights:v1";
const HIGHLIGHTS_EVENT = "user-highlights-updated";
const MAX_HIGHLIGHTS = 400;

function sanitizeQuote(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, 420);
}

export function readUserHighlights(): UserHighlight[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HIGHLIGHTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is UserHighlight =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.href === "string" &&
          typeof item.quote === "string" &&
          item.quote.trim().length >= 4,
      )
      .map((item) => ({
        ...item,
        href: normalizeStudyPath(item.href),
        color:
          item.color === "green" || item.color === "purple" || item.color === "yellow"
            ? item.color
            : "yellow",
        pageIndex: typeof item.pageIndex === "number" && item.pageIndex >= 0 ? item.pageIndex : 0,
        createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

function saveUserHighlights(list: UserHighlight[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      HIGHLIGHTS_STORAGE_KEY,
      JSON.stringify(list.slice(0, MAX_HIGHLIGHTS)),
    );
    window.dispatchEvent(new CustomEvent(HIGHLIGHTS_EVENT));
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function addUserHighlight(input: {
  href: string;
  subjectName: string;
  topicTitle: string;
  pageIndex: number;
  quote: string;
  color: HighlightColor;
}): UserHighlight | null {
  if (typeof window === "undefined") return null;
  const quote = sanitizeQuote(input.quote);
  if (quote.length < 6) return null;
  const href = normalizeStudyPath(input.href);
  if (!href) return null;

  const existing = readUserHighlights();
  const normQuote = quote.toLowerCase();
  const duplicate = existing.find(
    (item) => item.href === href && item.quote.toLowerCase() === normQuote,
  );
  if (duplicate) {
    const updated = existing.map((item) =>
      item.id === duplicate.id ? { ...item, color: input.color, createdAt: Date.now() } : item,
    );
    saveUserHighlights(updated);
    return { ...duplicate, color: input.color };
  }

  const created: UserHighlight = {
    id: `hl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    href,
    subjectName: input.subjectName || "Estudo",
    topicTitle: input.topicTitle || "Aula",
    pageIndex: Math.max(0, input.pageIndex),
    quote,
    color: input.color,
    createdAt: Date.now(),
  };

  saveUserHighlights([created, ...existing]);
  return created;
}

export function removeUserHighlight(id: string): void {
  if (typeof window === "undefined" || !id) return;
  const next = readUserHighlights().filter((item) => item.id !== id);
  saveUserHighlights(next);
}

export function clearAllHighlights(): void {
  if (typeof window === "undefined") return;
  saveUserHighlights([]);
}

export function useUserHighlights(filterHref?: string) {
  const [highlights, setHighlights] = useState<UserHighlight[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      const all = readUserHighlights();
      if (filterHref) {
        const norm = normalizeStudyPath(filterHref);
        setHighlights(all.filter((item) => item.href === norm));
      } else {
        setHighlights(all);
      }
      setHydrated(true);
    };
    sync();
    window.addEventListener(HIGHLIGHTS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(HIGHLIGHTS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [filterHref]);

  const remove = useCallback((id: string) => removeUserHighlight(id), []);
  const clearAll = useCallback(() => clearAllHighlights(), []);

  return { highlights, hydrated, remove, clearAll };
}
