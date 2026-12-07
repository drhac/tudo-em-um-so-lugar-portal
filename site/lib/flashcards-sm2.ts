"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import curatedFlashcards from "./flashcards-data.json";

export const FLASHCARDS_STORAGE_KEY = "tudo_em_um_flashcards_sm2_v1";
export const FLASHCARDS_EVENT_NAME = "flashcards-sm2-change";

export type ReviewQuality = 0 | 3 | 4 | 5;

export type FlashcardTag = "Conceito" | "Fórmula" | "Tabela" | "Exceção" | "Resumo";

export type FlashcardItem = {
  id: string;
  front: string;
  back: string;
  tag: FlashcardTag | string;
  lessonKey: string;
  subjectName: string;
  topicTitle: string;
  href: string;
};

export type CardProgress = {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number;
  lastQuality: ReviewQuality;
};

export type StoredFlashcard = FlashcardItem & {
  progress: CardProgress;
  updatedAt: number;
};

type FlashcardsStoreMap = Record<string, StoredFlashcard>;

type CuratedCardRaw = {
  id?: string;
  front: string;
  back: string;
  tag?: string;
};

type CuratedDeckEntry = CuratedCardRaw[] | { cards?: CuratedCardRaw[] };

type CuratedDataShape = {
  updatedAt: string | null;
  decks: Record<string, CuratedDeckEntry>;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function stripMarkdown(input: string): string {
  return input
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[-*•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(input: string, maxLen: number): string {
  if (input.length <= maxLen) return input;
  const sliced = input.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function normalizeFrontKey(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function extractFallbackCardsFromPages(
  lessonKey: string,
  subjectName: string,
  topicTitle: string,
  href: string,
  pages: readonly string[],
): FlashcardItem[] {
  const candidates: Array<{ front: string; back: string; tag: FlashcardTag }> = [];
  const seen = new Set<string>();

  const pushCard = (front: string, back: string, tag: FlashcardTag) => {
    const cleanFront = truncateText(stripMarkdown(front), 180);
    const cleanBack = truncateText(stripMarkdown(back), 320);
    if (cleanFront.length < 12 || cleanBack.length < 10) return;
    const key = normalizeFrontKey(cleanFront);
    if (!key || seen.has(key)) return;
    seen.add(key);
    candidates.push({ front: cleanFront, back: cleanBack, tag });
  };

  let currentHeading = topicTitle;

  for (const page of pages) {
    const lines = page.split(/\r?\n/);

    // 1. Extrair fórmulas explícitas ("Fórmula: ...")
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith("## ")) {
        currentHeading = stripMarkdown(line.replace(/^##+\s+/, ""));
        continue;
      }
      const formulaMatch = line.match(/^(?:\*\*)?F[oó]rmula(?:\*\*)?\s*:\s*(.+)$/i);
      if (formulaMatch) {
        const formulaBody = formulaMatch[1].trim();
        const contextLine =
          lines[i + 1]?.trim() && !lines[i + 1].trim().startsWith("#") && !lines[i + 1].trim().startsWith("|")
            ? stripMarkdown(lines[i + 1].trim())
            : "";
        pushCard(
          `Qual é a fórmula usada em "${currentHeading}" (${topicTitle})?`,
          contextLine ? `${formulaBody} — ${contextLine}` : formulaBody,
          "Fórmula",
        );
      }
    }

    // 2. Extrair linhas úteis de tabelas Markdown (|...|)
    let tableHeading = topicTitle;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith("## ")) {
        tableHeading = stripMarkdown(line.replace(/^##+\s+/, ""));
        continue;
      }
      if (line.startsWith("|") && line.endsWith("|")) {
        const tableLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
          tableLines.push(lines[i].trim());
          i++;
        }
        i--;
        if (tableLines.length >= 3) {
          const parseCells = (row: string) =>
            row
              .slice(1, -1)
              .split("|")
              .map((cell) => stripMarkdown(cell));

          const headers = parseCells(tableLines[0]);
          const dataRows = tableLines.slice(2).map(parseCells);
          for (const row of dataRows.slice(0, 3)) {
            if (row.length >= 2 && row[0] && row[1]) {
              const col0 = headers[0] || "Item";
              const restPairs = row
                .slice(1)
                .map((val, idx) => {
                  const h = headers[idx + 1];
                  return h ? `${h}: ${val}` : val;
                })
                .filter(Boolean)
                .join(" · ");

              if (restPairs) {
                pushCard(
                  `Em ${topicTitle} (${tableHeading}), o que caracteriza "${row[0]}" (${col0})?`,
                  restPairs,
                  "Tabela",
                );
              }
            }
          }
        }
      }
    }

    // 3. Extrair seções ## com o primeiro parágrafo/resumo relevante
    const sections = page.split(/^##\s+/m).slice(1);
    for (const section of sections) {
      const sectionLines = section.split(/\r?\n/);
      const title = stripMarkdown(sectionLines[0] ?? "");
      if (!title || /^(refer[eê]ncias|cr[eé]ditos|fontes|bibliografia)/i.test(title)) {
        continue;
      }

      const bodyLines: string[] = [];
      for (const raw of sectionLines.slice(1)) {
        const trimmed = raw.trim();
        if (!trimmed) {
          if (bodyLines.length >= 2) break;
          continue;
        }
        if (trimmed.startsWith("#") || trimmed.startsWith("|") || trimmed.startsWith("```")) {
          if (bodyLines.length > 0) break;
          continue;
        }
        if (/^(?:\*\*)?F[oó]rmula/i.test(trimmed)) continue;
        bodyLines.push(trimmed);
        if (bodyLines.join(" ").length >= 220) break;
      }

      const answer = stripMarkdown(bodyLines.join(" "));
      if (answer.length >= 20) {
        const isException = /exce[cç][aã]o|pegadinha|cuidado|aten[cç][aã]o|erro comum/i.test(
          `${title} ${answer}`,
        );
        pushCard(
          `Explique o ponto central de "${title}" em ${topicTitle}.`,
          answer,
          isException ? "Exceção" : "Conceito",
        );
      }
    }

    // 4. Fallback adicional com itens em negrito ("- **Termo**: definição")
    if (candidates.length < 6) {
      for (const raw of lines) {
        const match = raw.trim().match(/^[-*•]\s+\*\*([^*]{3,70})\*\*\s*[:—–-]\s*(.{15,})$/);
        if (match) {
          pushCard(
            `O que significa "${match[1].trim()}" em ${topicTitle}?`,
            match[2].trim(),
            "Conceito",
          );
        }
      }
    }
  }

  // Garantir pelo menos 1 cartão resumo caso o texto seja muito curto
  if (candidates.length === 0 && pages.length > 0) {
    const firstClean = stripMarkdown(pages[0]);
    if (firstClean) {
      pushCard(
        `Qual é a ideia principal de ${topicTitle} (${subjectName})?`,
        firstClean,
        "Resumo",
      );
    }
  }

  const finalSlice = candidates.slice(0, 8);
  return finalSlice.map((item, index) => ({
    id: `${lessonKey}::fb-${index + 1}`,
    front: item.front,
    back: item.back,
    tag: item.tag,
    lessonKey,
    subjectName,
    topicTitle,
    href,
  }));
}

export function getDeckForLesson(
  lessonKey: string,
  subjectName: string,
  topicTitle: string,
  href: string,
  pages: readonly string[],
): FlashcardItem[] {
  const data = curatedFlashcards as unknown as CuratedDataShape;
  const rawEntry = data?.decks?.[lessonKey];
  const curated = Array.isArray(rawEntry) ? rawEntry : rawEntry?.cards;

  if (Array.isArray(curated) && curated.length > 0) {
    return curated.map((item, idx) => ({
      id: item.id || `${lessonKey}::cur-${idx + 1}`,
      front: item.front,
      back: item.back,
      tag: item.tag || "Conceito",
      lessonKey,
      subjectName,
      topicTitle,
      href,
    }));
  }

  return extractFallbackCardsFromPages(lessonKey, subjectName, topicTitle, href, pages);
}

export function calculateSm2Progress(
  prev: CardProgress | undefined,
  quality: ReviewQuality,
  now = Date.now(),
): CardProgress {
  const prevEase = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;

  if (quality < 3) {
    const nextEase = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    return {
      repetitions: 0,
      intervalDays: 0,
      easeFactor: nextEase,
      nextReviewAt: now,
      lastQuality: quality,
    };
  }

  const qDiff = 5 - quality;
  const rawEase = prevEase + (0.1 - qDiff * (0.08 + qDiff * 0.02));
  const easeFactor = Math.max(1.3, Number(rawEase.toFixed(2)));

  let intervalDays: number;
  if (quality === 3) {
    intervalDays = prevReps === 0 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
  } else if (quality === 4) {
    if (prevReps === 0) intervalDays = 3;
    else if (prevReps === 1) intervalDays = 6;
    else intervalDays = Math.max(2, Math.round(prevInterval * easeFactor));
  } else {
    if (prevReps === 0) intervalDays = 4;
    else if (prevReps === 1) intervalDays = 10;
    else intervalDays = Math.max(4, Math.round(prevInterval * easeFactor * 1.3));
  }

  return {
    repetitions: prevReps + 1,
    intervalDays,
    easeFactor,
    nextReviewAt: now + intervalDays * DAY_MS,
    lastQuality: quality,
  };
}

export function formatIntervalHint(
  prev: CardProgress | undefined,
  quality: ReviewQuality,
): string {
  const next = calculateSm2Progress(prev, quality, 0);
  if (next.intervalDays <= 0) return "hoje";
  if (next.intervalDays === 1) return "1d";
  return `${next.intervalDays}d`;
}

function readStore(): FlashcardsStoreMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(FLASHCARDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as FlashcardsStoreMap;
  } catch {
    return {};
  }
}

function writeStore(store: FlashcardsStoreMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(FLASHCARDS_EVENT_NAME));
  } catch {
    // Ignora quota/privacidade do navegador em modo estático
  }
}

export function recordCardReview(card: FlashcardItem, quality: ReviewQuality): CardProgress {
  const now = Date.now();
  const store = readStore();
  const existing = store[card.id];
  const nextProgress = calculateSm2Progress(existing?.progress, quality, now);

  store[card.id] = {
    ...card,
    progress: nextProgress,
    updatedAt: now,
  };

  writeStore(store);
  return nextProgress;
}

export function resetCardProgress(id: string): void {
  const store = readStore();
  if (id in store) {
    delete store[id];
    writeStore(store);
  }
}

export function useFlashcardsStore() {
  const [store, setStore] = useState<FlashcardsStoreMap>({});
  const [hydrated, setHydrated] = useState(false);

  const sync = useCallback(() => {
    setStore(readStore());
    setHydrated(true);
  }, []);

  useEffect(() => {
    sync();
    if (typeof window === "undefined") return;

    const onCustom = () => sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === FLASHCARDS_STORAGE_KEY || event.key === null) {
        sync();
      }
    };

    window.addEventListener(FLASHCARDS_EVENT_NAME, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(FLASHCARDS_EVENT_NAME, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, [sync]);

  const cards = useMemo<StoredFlashcard[]>(() => {
    return Object.values(store).sort((a, b) => a.progress.nextReviewAt - b.progress.nextReviewAt);
  }, [store]);

  const dueCards = useMemo<StoredFlashcard[]>(() => {
    const now = Date.now();
    return cards.filter((card) => card.progress.nextReviewAt <= now);
  }, [cards]);

  const dueCount = dueCards.length;
  const totalReviewed = cards.length;
  const masteredCount = useMemo(
    () =>
      cards.filter(
        (card) => card.progress.repetitions >= 2 && card.progress.intervalDays >= 6,
      ).length,
    [cards],
  );

  const review = useCallback((card: FlashcardItem, quality: ReviewQuality) => {
    return recordCardReview(card, quality);
  }, []);

  const resetCard = useCallback((id: string) => {
    resetCardProgress(id);
  }, []);

  const getProgress = useCallback(
    (id: string): CardProgress | undefined => store[id]?.progress,
    [store],
  );

  return {
    cards,
    dueCards,
    dueCount,
    totalReviewed,
    masteredCount,
    hydrated,
    getProgress,
    review,
    resetCard,
  };
}
