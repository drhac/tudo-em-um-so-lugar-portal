"use client";

import { useCallback, useEffect, useState } from "react";

const COMPLETED_KEY = "tudo-em-um:completed-topics:v1";
const LAST_VISITED_KEY = "tudo-em-um:last-visited:v1";
const STREAK_KEY = "tudo-em-um:study-streak:v1";
const PAGE_PROGRESS_KEY = "tudo-em-um:page-progress:v1";
const XP_STATE_KEY = "tudo-em-um:xp-state:v1";
const ACHIEVEMENTS_KEY = "tudo-em-um:achievements:v1";

const EVENT_NAME = "study-progress-updated";
export const REWARD_TOAST_EVENT = "study-reward-toast";

export type LastVisitedLesson = {
  href: string;
  visitedAt: number;
};

export type StudyStreak = {
  count: number;
  lastDate: string;
};

export type LessonPageProgress = {
  lastPage: number;
  totalPages: number;
  readPages: number[];
  updatedAt: number;
};

export type PageProgressMap = Record<string, LessonPageProgress>;

export type StudyXpState = {
  totalXp: number;
  dailyXp: number;
  dailyDate: string;
  dailyGoal: number;
  checkpointsDone: string[];
  visualsExplored: string[];
  completedXpLessons: string[];
  exploreSeenIds: string[];
  dailyGoalCelebratedDate: string;
};

export type StudyAchievementDef = {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  accent: "humanas" | "exatas" | "naturezas" | "outros";
};

export type RewardToastPayload = {
  id: string;
  kind: "achievement" | "daily-goal";
  title: string;
  description: string;
  xpBadge?: string;
};

export const STUDY_ACHIEVEMENTS: readonly StudyAchievementDef[] = [
  {
    id: "first-page",
    title: "Primeiro Passo",
    description: "Leu sua primeira página no portal",
    xpBonus: 10,
    accent: "exatas",
  },
  {
    id: "first-checkpoint",
    title: "Mente Curiosa",
    description: "Completou o 1º checkpoint de intuição em 5s",
    xpBonus: 15,
    accent: "humanas",
  },
  {
    id: "intuition-5",
    title: "Intuição Afiada",
    description: "Completou 5 micro-checkpoints de intuição",
    xpBonus: 25,
    accent: "humanas",
  },
  {
    id: "visual-explorer",
    title: "Cientista Visual",
    description: "Interagiu com 3 laboratórios ou ilustrações",
    xpBonus: 25,
    accent: "naturezas",
  },
  {
    id: "daily-goal",
    title: "Meta Diária Batida",
    description: "Alcançou sua meta diária de XP",
    xpBonus: 20,
    accent: "outros",
  },
  {
    id: "first-lesson",
    title: "Primeira Vitória",
    description: "Concluiu sua primeira aula completa",
    xpBonus: 30,
    accent: "naturezas",
  },
  {
    id: "streak-3",
    title: "Ritmo Constante",
    description: "Estudou por 3 dias seguidos",
    xpBonus: 40,
    accent: "outros",
  },
  {
    id: "polymath",
    title: "Mente Polímata",
    description: "Explorou aulas em 3 ou mais áreas diferentes",
    xpBonus: 35,
    accent: "exatas",
  },
] as const;

const DEFAULT_DAILY_GOAL = 50;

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

function extractAreaFromPath(path: string): string | null {
  const clean = normalizeStudyPath(path);
  const seg = clean.split("/").filter(Boolean)[0];
  if (seg === "humanas" || seg === "exatas" || seg === "naturezas" || seg === "outros") {
    return seg;
  }
  return null;
}

function defaultXpState(): StudyXpState {
  return {
    totalXp: 0,
    dailyXp: 0,
    dailyDate: todayIso(),
    dailyGoal: DEFAULT_DAILY_GOAL,
    checkpointsDone: [],
    visualsExplored: [],
    completedXpLessons: [],
    exploreSeenIds: [],
    dailyGoalCelebratedDate: "",
  };
}

function emitRewardToast(payload: RewardToastPayload): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent<RewardToastPayload>(REWARD_TOAST_EVENT, { detail: payload }));
  } catch {
    // Ignore dispatch errors.
  }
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

export function readAllPageProgress(): PageProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PAGE_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<LessonPageProgress>>;
    if (!parsed || typeof parsed !== "object") return {};
    const out: PageProgressMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!v || typeof v !== "object") continue;
      const key = normalizeStudyPath(k);
      const readPages = Array.isArray(v.readPages)
        ? Array.from(new Set(v.readPages.filter((n): n is number => typeof n === "number" && n >= 0))).sort(
            (a, b) => a - b,
          )
        : [];
      out[key] = {
        lastPage: typeof v.lastPage === "number" && v.lastPage >= 0 ? v.lastPage : 0,
        totalPages: typeof v.totalPages === "number" && v.totalPages > 0 ? v.totalPages : Math.max(1, readPages.length),
        readPages,
        updatedAt: typeof v.updatedAt === "number" ? v.updatedAt : Date.now(),
      };
    }
    return out;
  } catch {
    return {};
  }
}

export function readLessonPageProgress(path: string): LessonPageProgress | null {
  const key = normalizeStudyPath(path);
  if (!key) return null;
  const all = readAllPageProgress();
  return all[key] ?? null;
}

export function readXpState(): StudyXpState {
  if (typeof window === "undefined") return defaultXpState();
  try {
    const raw = window.localStorage.getItem(XP_STATE_KEY);
    if (!raw) return defaultXpState();
    const parsed = JSON.parse(raw) as Partial<StudyXpState>;
    const today = todayIso();
    const sameDay = parsed?.dailyDate === today;
    return {
      totalXp: typeof parsed?.totalXp === "number" && parsed.totalXp >= 0 ? parsed.totalXp : 0,
      dailyXp: sameDay && typeof parsed?.dailyXp === "number" && parsed.dailyXp >= 0 ? parsed.dailyXp : 0,
      dailyDate: today,
      dailyGoal:
        typeof parsed?.dailyGoal === "number" && parsed.dailyGoal >= 20 && parsed.dailyGoal <= 500
          ? parsed.dailyGoal
          : DEFAULT_DAILY_GOAL,
      checkpointsDone: Array.isArray(parsed?.checkpointsDone)
        ? parsed.checkpointsDone.filter((x): x is string => typeof x === "string")
        : [],
      visualsExplored: Array.isArray(parsed?.visualsExplored)
        ? parsed.visualsExplored.filter((x): x is string => typeof x === "string")
        : [],
      completedXpLessons: Array.isArray(parsed?.completedXpLessons)
        ? parsed.completedXpLessons.filter((x): x is string => typeof x === "string")
        : [],
      exploreSeenIds: Array.isArray(parsed?.exploreSeenIds)
        ? parsed.exploreSeenIds.filter((x): x is string => typeof x === "string")
        : [],
      dailyGoalCelebratedDate:
        typeof parsed?.dailyGoalCelebratedDate === "string" ? parsed.dailyGoalCelebratedDate : "",
    };
  } catch {
    return defaultXpState();
  }
}

function writeXpState(state: StudyXpState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(XP_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors.
  }
}

export function readUnlockedAchievements(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return {};
    const clean: Record<string, number> = {};
    for (const [id, ts] of Object.entries(parsed)) {
      if (typeof ts === "number" && ts > 0) clean[id] = ts;
    }
    return clean;
  } catch {
    return {};
  }
}

function writeUnlockedAchievements(map: Record<string, number>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors.
  }
}

function touchStudyStreak(): number {
  if (typeof window === "undefined") return 0;
  try {
    const today = todayIso();
    const yesterday = yesterdayIso();
    const raw = window.localStorage.getItem(STREAK_KEY);
    let count = 1;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudyStreak>;
      if (parsed?.lastDate === today && typeof parsed.count === "number" && parsed.count > 0) {
        return parsed.count;
      }
      if (parsed?.lastDate === yesterday && typeof parsed.count === "number" && parsed.count > 0) {
        count = parsed.count + 1;
      }
    }
    window.localStorage.setItem(STREAK_KEY, JSON.stringify({ count, lastDate: today }));
    return count;
  } catch {
    return 0;
  }
}

function evaluateAndUnlockAchievements(xpState: StudyXpState): StudyXpState {
  const unlocked = readUnlockedAchievements();
  const completed = readCompletedTopics();
  const pageMap = readAllPageProgress();
  const streakCount = readStudyStreak().count;

  const totalPagesRead = Object.values(pageMap).reduce((sum, item) => sum + item.readPages.length, 0);
  const visitedAreas = new Set<string>();
  for (const key of Object.keys(pageMap)) {
    const area = extractAreaFromPath(key);
    if (area) visitedAreas.add(area);
  }
  for (const key of completed) {
    const area = extractAreaFromPath(key);
    if (area) visitedAreas.add(area);
  }

  const conditions: Record<string, boolean> = {
    "first-page": totalPagesRead >= 1,
    "first-checkpoint": xpState.checkpointsDone.length >= 1,
    "intuition-5": xpState.checkpointsDone.length >= 5,
    "visual-explorer": xpState.visualsExplored.length >= 3,
    "daily-goal": xpState.dailyXp >= xpState.dailyGoal,
    "first-lesson": completed.size >= 1,
    "streak-3": streakCount >= 3,
    polymath: visitedAreas.size >= 3,
  };

  let changed = false;
  let bonusXp = 0;

  for (const def of STUDY_ACHIEVEMENTS) {
    if (!unlocked[def.id] && conditions[def.id]) {
      unlocked[def.id] = Date.now();
      changed = true;
      bonusXp += def.xpBonus;
      emitRewardToast({
        id: `ach-${def.id}-${Date.now()}`,
        kind: "achievement",
        title: `Conquista: ${def.title}`,
        description: def.description,
        xpBadge: `+${def.xpBonus} XP`,
      });
    }
  }

  let nextXp = xpState;
  if (changed) {
    writeUnlockedAchievements(unlocked);
    if (bonusXp > 0) {
      nextXp = {
        ...xpState,
        totalXp: xpState.totalXp + bonusXp,
        dailyXp: xpState.dailyXp + bonusXp,
      };
      writeXpState(nextXp);
    }
  }

  const today = todayIso();
  if (nextXp.dailyXp >= nextXp.dailyGoal && nextXp.dailyGoalCelebratedDate !== today) {
    const alreadyTriggeredAchievementToast = changed && !unlocked["daily-goal"];
    nextXp = { ...nextXp, dailyGoalCelebratedDate: today };
    writeXpState(nextXp);
    if (!alreadyTriggeredAchievementToast && unlocked["daily-goal"]) {
      // Avoid double-toast on the exact same moment the "daily-goal" achievement itself unlocked
      const justUnlockedNow = Date.now() - unlocked["daily-goal"] < 1500;
      if (!justUnlockedNow) {
        emitRewardToast({
          id: `goal-${today}`,
          kind: "daily-goal",
          title: "Meta diária batida!",
          description: `Você atingiu ${nextXp.dailyXp} de ${nextXp.dailyGoal} XP hoje.`,
          xpBadge: `${nextXp.dailyXp} XP`,
        });
      }
    }
  }

  return nextXp;
}

function awardXpInternal(delta: number, mutate?: (draft: StudyXpState) => StudyXpState): StudyXpState {
  const current = readXpState();
  const base = mutate ? mutate(current) : current;
  const updated: StudyXpState = {
    ...base,
    totalXp: base.totalXp + delta,
    dailyXp: base.dailyXp + delta,
    dailyDate: todayIso(),
  };
  writeXpState(updated);
  touchStudyStreak();
  return evaluateAndUnlockAchievements(updated);
}

export function setDailyGoalXp(goal: number): void {
  if (typeof window === "undefined") return;
  const safeGoal = Math.min(300, Math.max(20, Math.round(goal)));
  const current = readXpState();
  writeXpState({ ...current, dailyGoal: safeGoal });
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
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

export function recordPageRead(
  path: string,
  pageIndex: number,
  totalPages: number,
): { xpGained: number; isFirstRead: boolean } {
  if (typeof window === "undefined") return { xpGained: 0, isFirstRead: false };
  const key = normalizeStudyPath(path);
  if (!key || key === "/") return { xpGained: 0, isFirstRead: false };

  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.max(0, Math.min(safeTotal - 1, pageIndex));

  const all = readAllPageProgress();
  const prev = all[key];
  const prevSet = new Set(prev?.readPages ?? []);
  const isFirstRead = !prevSet.has(safePage);
  prevSet.add(safePage);

  all[key] = {
    lastPage: safePage,
    totalPages: safeTotal,
    readPages: Array.from(prevSet).sort((a, b) => a - b),
    updatedAt: Date.now(),
  };

  try {
    window.localStorage.setItem(PAGE_PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors.
  }

  let xpGained = 0;
  if (isFirstRead) {
    xpGained = 5;
    awardXpInternal(xpGained);
  } else {
    touchStudyStreak();
  }

  window.dispatchEvent(new CustomEvent(EVENT_NAME));
  return { xpGained, isFirstRead };
}

export function recordCheckpointCompleted(checkpointId: string): {
  xpGained: number;
  alreadyDone: boolean;
} {
  if (typeof window === "undefined" || !checkpointId) {
    return { xpGained: 0, alreadyDone: true };
  }
  const current = readXpState();
  if (current.checkpointsDone.includes(checkpointId)) {
    return { xpGained: 0, alreadyDone: true };
  }
  const xpGained = 10;
  awardXpInternal(xpGained, (draft) => ({
    ...draft,
    checkpointsDone: [...draft.checkpointsDone, checkpointId].slice(-600),
  }));
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
  return { xpGained, alreadyDone: false };
}

export function recordVisualExplored(visualKey: string): {
  xpGained: number;
  alreadyDone: boolean;
} {
  if (typeof window === "undefined" || !visualKey) {
    return { xpGained: 0, alreadyDone: true };
  }
  const current = readXpState();
  if (current.visualsExplored.includes(visualKey)) {
    return { xpGained: 0, alreadyDone: true };
  }
  const xpGained = 15;
  awardXpInternal(xpGained, (draft) => ({
    ...draft,
    visualsExplored: [...draft.visualsExplored, visualKey].slice(-300),
  }));
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
  return { xpGained, alreadyDone: false };
}

export function recordExploreCardSeen(cardId: string): {
  xpGained: number;
  alreadyDone: boolean;
} {
  if (typeof window === "undefined" || !cardId) {
    return { xpGained: 0, alreadyDone: true };
  }
  const current = readXpState();
  if (current.exploreSeenIds.includes(cardId)) {
    return { xpGained: 0, alreadyDone: true };
  }
  const xpGained = 5;
  awardXpInternal(xpGained, (draft) => ({
    ...draft,
    exploreSeenIds: [...draft.exploreSeenIds, cardId].slice(-500),
  }));
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
  return { xpGained, alreadyDone: false };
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
    if (nextState) {
      const xp = readXpState();
      if (!xp.completedXpLessons.includes(key)) {
        awardXpInternal(25, (draft) => ({
          ...draft,
          completedXpLessons: [...draft.completedXpLessons, key],
        }));
      } else {
        evaluateAndUnlockAchievements(xp);
      }
    }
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
    const xp = readXpState();
    if (!xp.completedXpLessons.includes(key)) {
      awardXpInternal(25, (draft) => ({
        ...draft,
        completedXpLessons: [...draft.completedXpLessons, key],
      }));
    } else {
      evaluateAndUnlockAchievements(xp);
    }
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
  const [xpState, setXpState] = useState<StudyXpState>(() => defaultXpState());
  const [unlockedAchievements, setUnlockedAchievements] = useState<Record<string, number>>({});
  const [pageProgressMap, setPageProgressMap] = useState<PageProgressMap>({});

  useEffect(() => {
    const sync = () => {
      setCompleted(readCompletedTopics());
      setLastVisited(readLastVisitedLesson());
      setStreak(readStudyStreak().count);
      setXpState(readXpState());
      setUnlockedAchievements(readUnlockedAchievements());
      setPageProgressMap(readAllPageProgress());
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

  const getLessonPageProgress = useCallback(
    (path: string) => pageProgressMap[normalizeStudyPath(path)] ?? null,
    [pageProgressMap],
  );

  return {
    completed,
    totalCompleted: completed.size,
    lastVisited,
    streak,
    xpState,
    unlockedAchievements,
    pageProgressMap,
    isCompleted,
    toggle,
    getLessonPageProgress,
  };
}
