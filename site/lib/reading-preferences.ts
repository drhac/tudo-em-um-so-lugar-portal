"use client";

import { useCallback, useEffect, useState } from "react";

export type ReadingTheme = "night" | "sepia" | "light";
export type ReadingFontScale = "sm" | "md" | "lg" | "xl";
export type ReadingLayoutMode = "paged" | "continuous";

export type ReadingPreferences = {
  theme: ReadingTheme;
  fontScale: ReadingFontScale;
  layoutMode: ReadingLayoutMode;
  focusMode: boolean;
};

export const READING_PREFS_STORAGE_KEY = "tudo-em-um:reading-prefs:v1";
const READING_PREFS_EVENT = "reading-prefs-updated";

export const FONT_SCALE_VALUES: Record<ReadingFontScale, number> = {
  sm: 0.94,
  md: 1,
  lg: 1.09,
  xl: 1.18,
};

export const FONT_SCALE_ORDER: readonly ReadingFontScale[] = ["sm", "md", "lg", "xl"];

export const DEFAULT_READING_PREFS: ReadingPreferences = {
  theme: "night",
  fontScale: "md",
  layoutMode: "paged",
  focusMode: false,
};

function sanitizePrefs(raw: unknown): ReadingPreferences {
  if (!raw || typeof raw !== "object") return DEFAULT_READING_PREFS;
  const obj = raw as Partial<ReadingPreferences>;
  const theme: ReadingTheme =
    obj.theme === "sepia" || obj.theme === "light" || obj.theme === "night"
      ? obj.theme
      : "night";
  const fontScale: ReadingFontScale =
    obj.fontScale === "sm" ||
    obj.fontScale === "md" ||
    obj.fontScale === "lg" ||
    obj.fontScale === "xl"
      ? obj.fontScale
      : "md";
  const layoutMode: ReadingLayoutMode =
    obj.layoutMode === "continuous" || obj.layoutMode === "paged"
      ? obj.layoutMode
      : "paged";
  const focusMode = Boolean(obj.focusMode);
  return { theme, fontScale, layoutMode, focusMode };
}

export function applyReadingPreferencesToDom(prefs: ReadingPreferences): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (prefs.theme === "night") {
    root.removeAttribute("data-reading-theme");
  } else {
    root.setAttribute("data-reading-theme", prefs.theme);
  }
  if (prefs.focusMode) {
    root.setAttribute("data-focus-mode", "true");
  } else {
    root.removeAttribute("data-focus-mode");
  }
  root.style.setProperty("--lesson-font-scale", String(FONT_SCALE_VALUES[prefs.fontScale]));
}

export function readReadingPreferences(): ReadingPreferences {
  if (typeof window === "undefined") return DEFAULT_READING_PREFS;
  try {
    const raw = window.localStorage.getItem(READING_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_READING_PREFS;
    return sanitizePrefs(JSON.parse(raw));
  } catch {
    return DEFAULT_READING_PREFS;
  }
}

export function writeReadingPreferences(patch: Partial<ReadingPreferences>): ReadingPreferences {
  const current = readReadingPreferences();
  const next = sanitizePrefs({ ...current, ...patch });
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(READING_PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors gracefully.
    }
    applyReadingPreferencesToDom(next);
    window.dispatchEvent(new CustomEvent(READING_PREFS_EVENT));
  }
  return next;
}

export function useReadingPreferences() {
  const [prefs, setPrefs] = useState<ReadingPreferences>(DEFAULT_READING_PREFS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      const current = readReadingPreferences();
      setPrefs(current);
      applyReadingPreferencesToDom(current);
      setHydrated(true);
    };
    sync();
    window.addEventListener(READING_PREFS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(READING_PREFS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const updatePrefs = useCallback((patch: Partial<ReadingPreferences>) => {
    const next = writeReadingPreferences(patch);
    setPrefs(next);
  }, []);

  return { prefs, hydrated, updatePrefs };
}

/**
 * Script inline executado antes da hidratação para evitar flash de tema ao carregar.
 */
export const READING_THEME_BOOT_SCRIPT = `(function(){try{var raw=localStorage.getItem(${JSON.stringify(READING_PREFS_STORAGE_KEY)});if(!raw)return;var p=JSON.parse(raw);var r=document.documentElement;if(p&&p.theme&&p.theme!=='night'){r.setAttribute('data-reading-theme',p.theme);}if(p&&p.focusMode){r.setAttribute('data-focus-mode','true');}var map={sm:'0.94',md:'1',lg:'1.09',xl:'1.18'};if(p&&p.fontScale&&map[p.fontScale]){r.style.setProperty('--lesson-font-scale',map[p.fontScale]);}}catch(e){}})();`;
