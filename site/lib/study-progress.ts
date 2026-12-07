"use client";

import { useCallback, useEffect, useState } from "react";

const COMPLETED_KEY = "tudo-em-um:completed-topics:v1";
const LAST_VISITED_KEY = "tudo-em-um:last-visited:v1";
const STREAK_KEY = "tudo-em-um:study-streak:v1";
const EVENT_NAME = "study-progress-updated";

export type LastVisitedLesson = {
  href: string;
  visitedAt: number;
};

export type StudyStreak = {
  count: number;
  lastDate: string;
};

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function normalizeStudyPath(path: string): string {
  if (!path) return "";
  const clean = path.split("?")[0].split("#")[0];
  return clean.endsWith("/") ? clean : `${clean}/`;
}

export function readCompletedTopics(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(COMPLETED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed
        .filter((item): item is string => typeof item === "string")
        .map(normalizeStudyPath),
    );
  } catch {
    return new Set();
  }
}

export function readLastVisitedLesson(): LastVisitedLesson | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_VISITED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastVisitedLesson>;
    if (typeof parsed?.href !== "string" || !parsed.href) return null;
    return {
      href: normalizeStudyPath(parsed.href),
      visitedAt: typeof parsed.visitedAt === "number" ? parsed.visitedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function readStudyStreak(): StudyStreak {
  if (typeof window === "undefined") return { count: 0, lastDate: "" };
  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    if (!raw) return { count: 0, lastDate: "" };
    const parsed = JSON.parse(raw) as Partial<StudyStreak>;
    const count = typeof parsed?.count === "number" && parsed.count > 0 ? parsed.count : 0;
    const lastDate = typeof parsed?.lastDate === "string" ? parsed.lastDate : "";
    if (!lastDate) return { count: 0, lastDate: "" };
    const today = todayIso();
    const yesterday = yesterdayIso();
    if (lastDate !== today && lastDate !== yesterday) {
      return { count: 0, lastDate };
    }
    return { count, lastDate };
  } catch {
    return { count: 0, lastDate: "" };
  }
}

function touchStudyStreak(): void {
  if (typeof window === "undefined") return;
  try {
    const today = todayIso();
    const yesterday = yesterdayIso();
    const raw = window.localStorage.getItem(STREAK_KEY);
    let count = 1;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudyStreak>;
      if (parsed?.lastDate === today && typeof parsed.count === "number" && parsed.count > 0) {
        return;
      }
      if (parsed?.lastDate === yesterday && typeof parsed.count === "number" && parsed.count > 0) {
        count = parsed.count + 1;
      }
    }
    window.localStorage.setItem(STREAK_KEY, JSON.stringify({ count, lastDate: today }));
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function recordVisitedLesson(path: string): void {
  if (typeof window === "undefined") return;
  const href = normalizeStudyPath(path);
  if (!href || href === "/") return;
  try {
    window.localStorage.setItem(
      LAST_VISITED_KEY,
      JSON.stringify({ href, visitedAt: Date.now() }),
    );
    touchStudyStreak();
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function toggleCompletedTopic(path: string): boolean {
  if (typeof window === "undefined") return false;
  const key = normalizeStudyPath(path);
  if (!key) return false;
  const current = readCompletedTopics();
  let nextState: boolean;
  if (current.has(key)) {
    current.delete(key);
    nextState = false;
  } else {
    current.add(key);
    nextState = true;
    touchStudyStreak();
  }
  try {
    window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(Array.from(current)));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully.
  }
  return nextState;
}

export function markCompletedTopic(path: string): void {
  if (typeof window === "undefined") return;
  const key = normalizeStudyPath(path);
  if (!key) return;
  const current = readCompletedTopics();
  if (current.has(key)) return;
  current.add(key);
  touchStudyStreak();
  try {
    window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(Array.from(current)));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function getMasteryRank(completedCount: number, total: number): {
  title: string;
  nextAt: number | null;
} {
  if (completedCount === 0) return { title: "Trilha pronta", nextAt: 1 };
  const pct = total > 0 ? (completedCount / total) * 100 : 0;
  if (completedCount < 5) return { title: "Primeiros passos", nextAt: 5 };
  if (completedCount < 20) return { title: "Ritmo constante", nextAt: 20 };
  if (pct < 25) return { title: "Base sólida", nextAt: Math.ceil(total * 0.25) };
  if (pct < 60) return { title: "Nível Vestibular", nextAt: Math.ceil(total * 0.6) };
  if (pct < 100) return { title: "Alta Performance", nextAt: total };
  return { title: "Domínio Completo", nextAt: null };
}

export function useStudyProgress() {
  const [completed, setCompleted] = useState<Set<string>>(() => new Set());
  const [lastVisited, setLastVisited] = useState<LastVisitedLesson | null>(null);
  const [streak, setStreak] = useState<number>(0);

  useEffect(() => {
    const sync = () => {
      setCompleted(readCompletedTopics());
      setLastVisited(readLastVisitedLesson());
      setStreak(readStudyStreak().count);
    };
    sync();
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isCompleted = useCallback(
    (path: string) => completed.has(normalizeStudyPath(path)),
    [completed],
  );

  const toggle = useCallback((path: string) => toggleCompletedTopic(path), []);

  return {
    completed,
    totalCompleted: completed.size,
    lastVisited,
    streak,
    isCompleted,
    toggle,
  };
}
