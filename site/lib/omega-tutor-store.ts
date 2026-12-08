"use client";

export type TutorTabId = "chat" | "quiz" | "essay" | "errors";
export type TutorChatMode = "socratic" | "feynman" | "free" | "explain_selection";

export type TutorMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: TutorChatMode;
  createdAt: number;
};

export type TutorChatThread = {
  key: string;
  title: string;
  subject: string;
  updatedAt: number;
  messages: TutorMessage[];
};

export type TutorQuizQuestion = {
  stem: string;
  board: string;
  difficulty: string;
  subject: string;
  topic: string;
  options: Array<{ letter: string; text: string }>;
  correctLetter: string;
  explanation: string;
  tip?: string;
};

export type ErrorNotebookItem = {
  id: string;
  createdAt: number;
  href: string;
  subject: string;
  topic: string;
  board: string;
  difficulty: string;
  stem: string;
  options: Array<{ letter: string; text: string }>;
  correctLetter: string;
  userWrongLetter: string;
  explanation: string;
  tip?: string;
  resolved: boolean;
};

export type EnemScores = {
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  c5: number;
  total: number;
};

export type SavedEssayReview = {
  id: string;
  createdAt: number;
  theme: string;
  excerpt: string;
  wordCount: number;
  scores: EnemScores | null;
  feedback: string;
};

export type OpenOmegaTutorPayload = {
  tab?: TutorTabId;
  mode?: TutorChatMode;
  prefill?: string;
  quote?: string;
  autoSend?: boolean;
};

export const TUTOR_CHATS_STORAGE_KEY = "tudo-em-um:omega-tutor-chats:v1";
export const TUTOR_ERRORS_STORAGE_KEY = "tudo-em-um:omega-error-notebook:v1";
export const TUTOR_ESSAYS_STORAGE_KEY = "tudo-em-um:omega-essays:v1";
export const OMEGA_TUTOR_OPEN_EVENT = "omega-tutor:open";
export const OMEGA_TUTOR_STORE_EVENT = "omega-tutor:store-updated";

const MAX_THREADS = 25;
const MAX_MESSAGES_PER_THREAD = 36;
const MAX_ERRORS = 120;
const MAX_ESSAYS = 30;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(OMEGA_TUTOR_STORE_EVENT));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function openOmegaTutor(detail: OpenOmegaTutorPayload = {}): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<OpenOmegaTutorPayload>(OMEGA_TUTOR_OPEN_EVENT, { detail }));
}

export function readTutorThreads(): Record<string, TutorChatThread> {
  const data = readJson<Record<string, TutorChatThread>>(TUTOR_CHATS_STORAGE_KEY, {});
  return data && typeof data === "object" ? data : {};
}

export function saveTutorThread(thread: TutorChatThread): void {
  const all = readTutorThreads();
  all[thread.key] = {
    ...thread,
    messages: thread.messages.slice(-MAX_MESSAGES_PER_THREAD),
    updatedAt: Date.now(),
  };

  const entries = Object.values(all)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_THREADS);
  const pruned: Record<string, TutorChatThread> = {};
  for (const item of entries) pruned[item.key] = item;
  writeJson(TUTOR_CHATS_STORAGE_KEY, pruned);
}

export function clearTutorThread(key: string): void {
  const all = readTutorThreads();
  delete all[key];
  writeJson(TUTOR_CHATS_STORAGE_KEY, all);
}

export function readErrorNotebook(): ErrorNotebookItem[] {
  const list = readJson<ErrorNotebookItem[]>(TUTOR_ERRORS_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function addErrorNotebookItem(item: Omit<ErrorNotebookItem, "id" | "createdAt" | "resolved">): ErrorNotebookItem {
  const existing = readErrorNotebook();
  const created: ErrorNotebookItem = {
    ...item,
    id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    resolved: false,
  };
  writeJson(TUTOR_ERRORS_STORAGE_KEY, [created, ...existing].slice(0, MAX_ERRORS));
  return created;
}

export function toggleErrorResolved(id: string, resolved: boolean): ErrorNotebookItem[] {
  const next = readErrorNotebook().map((item) =>
    item.id === id ? { ...item, resolved } : item,
  );
  writeJson(TUTOR_ERRORS_STORAGE_KEY, next);
  return next;
}

export function removeErrorNotebookItem(id: string): ErrorNotebookItem[] {
  const next = readErrorNotebook().filter((item) => item.id !== id);
  writeJson(TUTOR_ERRORS_STORAGE_KEY, next);
  return next;
}

export function readSavedEssays(): SavedEssayReview[] {
  const list = readJson<SavedEssayReview[]>(TUTOR_ESSAYS_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function addSavedEssay(entry: Omit<SavedEssayReview, "id" | "createdAt">): SavedEssayReview[] {
  const existing = readSavedEssays();
  const created: SavedEssayReview = {
    ...entry,
    id: `essay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };
  const next = [created, ...existing].slice(0, MAX_ESSAYS);
  writeJson(TUTOR_ESSAYS_STORAGE_KEY, next);
  return next;
}

export function removeSavedEssay(id: string): SavedEssayReview[] {
  const next = readSavedEssays().filter((e) => e.id !== id);
  writeJson(TUTOR_ESSAYS_STORAGE_KEY, next);
  return next;
}

export function parseEnemScoresFromText(raw: string): {
  scores: EnemScores | null;
  cleanMarkdown: string;
} {
  const match = raw.match(/<<<ENEM_SCORES:(\{[^>]+\})>>>/);
  if (!match) {
    return { scores: null, cleanMarkdown: raw };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<EnemScores>;
    const clampComp = (v: unknown) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return 0;
      return Math.min(200, Math.max(0, Math.round(n / 20) * 20));
    };
    const c1 = clampComp(parsed.c1);
    const c2 = clampComp(parsed.c2);
    const c3 = clampComp(parsed.c3);
    const c4 = clampComp(parsed.c4);
    const c5 = clampComp(parsed.c5);
    const total = c1 + c2 + c3 + c4 + c5;
    const cleanMarkdown = raw.replace(match[0], "").trim();
    return {
      scores: { c1, c2, c3, c4, c5, total },
      cleanMarkdown,
    };
  } catch {
    return { scores: null, cleanMarkdown: raw.replace(match[0], "").trim() };
  }
}
