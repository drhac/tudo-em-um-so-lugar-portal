"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Compass,
  FlaskConical,
  Lightbulb,
  ListTree,
  Search,
  Sparkles,
  X,
} from "lucide-react";

import {
  ALL_CATALOG_LESSONS,
  getCatalogLessonByHref,
  TOTAL_CATALOG_LESSONS,
  type CatalogLessonItem,
} from "@/lib/catalog-index";
import {
  renderFormulaKatex,
  renderRawLatexDisplay,
  renderRawLatexInline,
  splitFormulaAndNote,
} from "@/lib/katex-formula";
import { useReadingPreferences } from "@/lib/reading-preferences";
import {
  readLessonPageProgress,
  recordPageRead,
  recordVisitedLesson,
  recordVisualExplored,
  useStudyProgress,
} from "@/lib/study-progress";
import { useUserHighlights, type UserHighlight } from "@/lib/user-highlights";
import {
  InlineConceptVisual,
  matchContextualVisual,
  type InlineVisualId,
} from "./inline-visuals";
import {
  LessonQuickSummaryCard,
  PageIntuitionCheckpoint,
  type LessonOutlinePill,
} from "./lesson-dopamine-cards";
import { GlossaryTermChip, type GlossaryEntry } from "./glossary-term-chip";
import { LessonFlashcards } from "./lesson-flashcards";
import { PassiveAudioPlayer } from "./passive-audio-player";
import { ReadingComfortBar } from "./reading-comfort-bar";
import {
  LessonHighlightsDrawer,
  SelectionHighlighterTooltip,
} from "./selection-highlighter";
import { triggerSparkBurst } from "./spark-burst";

type LessonReaderProps = {
  pages: readonly string[];
  credits: string;
  subjectSlug?: string;
  topicSlug?: string;
  visualLab?: ReactNode;
  nextTopic?: { href: string; title: string };
  previousTopic?: { href: string; title: string };
};

type GlossaryMatchCtx = {
  entries: readonly GlossaryEntry[];
  used: Set<string>;
  maxPerPage: number;
};

const isWordChar = (ch: string | undefined): boolean =>
  Boolean(ch && /[a-z0-9]/.test(ch));

const applyGlossaryLinksToText = (
  text: string,
  glossaryCtx?: GlossaryMatchCtx,
): ReactNode => {
  if (
    !glossaryCtx ||
    glossaryCtx.entries.length === 0 ||
    glossaryCtx.used.size >= glossaryCtx.maxPerPage ||
    text.length < 10
  ) {
    return text;
  }

  const normChars: string[] = [];
  const origIndices: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const base = text[i]
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    for (const ch of base) {
      normChars.push(ch);
      origIndices.push(i);
    }
  }
  const normText = normChars.join("");

  type Hit = { start: number; end: number; entry: GlossaryEntry };
  const hits: Hit[] = [];

  for (const entry of glossaryCtx.entries) {
    if (glossaryCtx.used.size + hits.length >= glossaryCtx.maxPerPage) break;
    if (glossaryCtx.used.has(entry.norm)) continue;
    let from = 0;
    while (from < normText.length) {
      const idx = normText.indexOf(entry.norm, from);
      if (idx === -1) break;
      const endNorm = idx + entry.norm.length;
      if (!isWordChar(normText[idx - 1]) && !isWordChar(normText[endNorm])) {
        const origStart = origIndices[idx];
        const origEnd = (origIndices[endNorm - 1] ?? origStart) + 1;
        const overlaps = hits.some((h) => origStart < h.end && origEnd > h.start);
        if (!overlaps) {
          hits.push({ start: origStart, end: origEnd, entry });
          break;
        }
      }
      from = idx + entry.norm.length;
    }
    if (hits.length >= 2) break;
  }

  if (hits.length === 0) return text;
  hits.sort((a, b) => a.start - b.start);

  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const h of hits) {
    if (glossaryCtx.used.has(h.entry.norm)) continue;
    glossaryCtx.used.add(h.entry.norm);
    if (h.start > cursor) nodes.push(text.slice(cursor, h.start));
    nodes.push(
      <GlossaryTermChip
        key={`gl-${h.entry.norm}-${h.start}`}
        label={text.slice(h.start, h.end)}
        entry={h.entry}
      />,
    );
    cursor = h.end;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes.length > 0 ? nodes : text;
};

const applyUserHighlightsToText = (
  text: string,
  userHighlights?: readonly UserHighlight[],
  glossaryCtx?: GlossaryMatchCtx,
): ReactNode => {
  if (!userHighlights || userHighlights.length === 0 || text.length < 6) {
    return applyGlossaryLinksToText(text, glossaryCtx);
  }

  const lowerText = text.toLowerCase();
  type MatchSpan = { start: number; end: number; hl: UserHighlight };
  const spans: MatchSpan[] = [];

  for (const hl of userHighlights) {
    const q = hl.quote.trim();
    if (q.length < 6) continue;
    const idx = lowerText.indexOf(q.toLowerCase());
    if (idx !== -1) {
      spans.push({ start: idx, end: idx + q.length, hl });
      continue;
    }
    // Se o grifo cruzar fronteira de negrito (**), marca o maior fragmento contínuo presente neste nó
    const words = q.split(/\s+/);
    if (words.length >= 4) {
      const prefix = words.slice(0, Math.min(6, words.length)).join(" ");
      const pIdx = lowerText.indexOf(prefix.toLowerCase());
      if (pIdx !== -1 && prefix.length >= 16) {
        spans.push({ start: pIdx, end: pIdx + prefix.length, hl });
      }
    }
  }

  if (spans.length === 0) return applyGlossaryLinksToText(text, glossaryCtx);
  spans.sort((a, b) => a.start - b.start || b.end - a.end);

  const nodes: ReactNode[] = [];
  let cursor = 0;
  let k = 0;
  for (const sp of spans) {
    if (sp.start < cursor) continue;
    if (sp.start > cursor) {
      nodes.push(applyGlossaryLinksToText(text.slice(cursor, sp.start), glossaryCtx));
    }
    nodes.push(
      <mark
        key={`uhl-${sp.hl.id}-${k++}`}
        data-user-hl={sp.hl.id}
        data-hl-color={sp.hl.color}
        className="user-highlight-mark"
      >
        {text.slice(sp.start, sp.end)}
      </mark>,
    );
    cursor = sp.end;
  }
  if (cursor < text.length) {
    nodes.push(applyGlossaryLinksToText(text.slice(cursor), glossaryCtx));
  }
  return nodes;
};

const highlightPlainText = (
  text: string,
  highlightTerm?: string,
  userHighlights?: readonly UserHighlight[],
  glossaryCtx?: GlossaryMatchCtx,
): ReactNode => {
  const cleanTerm = highlightTerm?.trim() ?? "";
  if (cleanTerm.length < 2) {
    return applyUserHighlightsToText(text, userHighlights, glossaryCtx);
  }

  // Mapeia índices do texto normalizado (sem acentos, minúsculas) de volta ao texto original
  const normChars: string[] = [];
  const origIndices: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const base = text[i]
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    for (const ch of base) {
      normChars.push(ch);
      origIndices.push(i);
    }
  }
  const normText = normChars.join("");
  const normQuery = cleanTerm
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (!normQuery || !normText.includes(normQuery)) {
    return applyUserHighlightsToText(text, userHighlights, glossaryCtx);
  }

  const nodes: ReactNode[] = [];
  let searchFrom = 0;
  let lastOrigEnd = 0;
  let hitIdx = 0;

  while (searchFrom < normText.length) {
    const found = normText.indexOf(normQuery, searchFrom);
    if (found === -1) break;
    const origStart = origIndices[found];
    const lastNormPos = found + normQuery.length - 1;
    const origEnd = (origIndices[lastNormPos] ?? origStart) + 1;

    if (origStart > lastOrigEnd) {
      nodes.push(
        applyUserHighlightsToText(text.slice(lastOrigEnd, origStart), userHighlights, glossaryCtx),
      );
    }
    nodes.push(
      <mark
        key={`hl-${origStart}-${hitIdx++}`}
        data-search-hit="true"
        className="search-highlight-mark"
      >
        {text.slice(origStart, origEnd)}
      </mark>,
    );
    lastOrigEnd = origEnd;
    searchFrom = found + normQuery.length;
  }

  if (lastOrigEnd < text.length) {
    nodes.push(applyUserHighlightsToText(text.slice(lastOrigEnd), userHighlights, glossaryCtx));
  }
  return nodes.length > 0 ? nodes : text;
};

const inline = (
  text: string,
  highlightTerm?: string,
  userHighlights?: readonly UserHighlight[],
  glossaryCtx?: GlossaryMatchCtx,
): ReactNode[] => {
  const result: ReactNode[] = [];
  // Inline LaTeX ($...$, currency-safe for R$/US$) is matched first so subscripts/backslashes inside $...$ go straight to KaTeX.
  const pattern =
    /(?<![A-Za-z\\$])\$(?!\$|\s)([^$\n]+?)(?<!\s)\$(?!\$|\d)|\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:https?:\/\/[^)]+|\/(?![/\\])[^)\s]*))\)|(https?:\/\/[^\s<>"']+)|([A-Za-z0-9τ])⃗(?:_([\p{L}\p{N}]+))?|(?<![\p{L}\p{N}_])([A-Za-zΔλρφτψ])_\{([^}]+)\}|(?<![\p{L}\p{N}_])([A-Za-zΔλρφτψ])_([\p{L}\p{N}]+)|\^([0-9n])/gu;
  const linkClass =
    "break-words text-[var(--accent-text)] underline decoration-[var(--accent-soft)]/50 underline-offset-4 transition-colors hover:decoration-[var(--accent-text)] hover:text-text focus-visible:outline-none focus-visible:shadow-focus";
  let offset = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > offset) {
      result.push(
        highlightPlainText(
          text.slice(offset, match.index),
          highlightTerm,
          userHighlights,
          glossaryCtx,
        ),
      );
    }
    if (match[1]) {
      const katexInline = renderRawLatexInline(match[1]);
      if (katexInline) {
        result.push(
          <span
            key={match.index}
            className="katex-inline-wrap mx-[0.06em] inline-block align-baseline text-text"
            dangerouslySetInnerHTML={{ __html: katexInline }}
          />,
        );
      } else {
        result.push(
          highlightPlainText(match[0], highlightTerm, userHighlights, glossaryCtx),
        );
      }
    } else if (match[2]) {
      result.push(
        <strong key={match.index} className="font-semibold text-text">
          {match[2].includes("$")
            ? inline(match[2], highlightTerm, userHighlights)
            : highlightPlainText(match[2], highlightTerm, userHighlights)}
        </strong>,
      );
    } else if (match[3]) {
      const targetHref = match[4];
      if (targetHref.startsWith("/") && !targetHref.startsWith("//")) {
        result.push(
          <Link key={match.index} href={targetHref} className={linkClass}>
            {highlightPlainText(match[3], highlightTerm, userHighlights)}
          </Link>,
        );
      } else {
        result.push(
          <a key={match.index} href={targetHref} className={linkClass}>
            {highlightPlainText(match[3], highlightTerm, userHighlights)}
          </a>,
        );
      }
    } else if (match[6]) {
      result.push(
        <span
          key={match.index}
          aria-label={`vetor ${match[6]}${match[7] ? ` ${match[7]}` : ""}`}
        >
          <span
            aria-hidden="true"
            className="inline-flex flex-col items-center align-middle leading-none"
          >
            <span className="text-[0.7em] leading-[0.65]">→</span>
            <span>{match[6]}</span>
          </span>
          {match[7] && <sub>{match[7]}</sub>}
        </span>,
      );
    } else if (match[8]) {
      result.push(
        <span key={match.index}>
          {match[8]}
          <sub>{match[9]}</sub>
        </span>,
      );
    } else if (match[10]) {
      result.push(
        <span key={match.index}>
          {match[10]}
          <sub>{match[11]}</sub>
        </span>,
      );
    } else if (match[12]) {
      result.push(<sup key={match.index}>{match[12]}</sup>);
    } else {
      let url = match[5];
      let suffix = "";
      // Keep sentence punctuation outside the link; retain balanced URL parentheses.
      while (
        /[.,;:!?]$/.test(url) ||
        (url.endsWith(")") &&
          (url.match(/\)/g) || []).length > (url.match(/\(/g) || []).length) ||
        (url.endsWith("]") &&
          (url.match(/\]/g) || []).length > (url.match(/\[/g) || []).length)
      ) {
        suffix = url.slice(-1) + suffix;
        url = url.slice(0, -1);
      }
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:")
          throw new Error("Invalid URL");
        result.push(
          <a key={match.index} href={url} className={linkClass}>
            {url}
          </a>,
          suffix,
        );
      } catch {
        result.push(match[5]);
      }
    }
    offset = pattern.lastIndex;
  }
  if (offset < text.length) {
    result.push(highlightPlainText(text.slice(offset), highlightTerm, userHighlights, glossaryCtx));
  }
  return result;
};

/** The approved text uses a small, explicit Markdown subset. Text is never inserted as HTML. */
type LessonSubtopic = { id: string; title: string; page: number };

function subtopicId(page: number, index: number) {
  return "lesson-page-" + (page + 1) + "-section-" + (index + 1);
}

function getSubtopics(pages: readonly string[]): LessonSubtopic[] {
  return pages.flatMap((source, page) => {
    let index = 0;
    return source.split(String.fromCharCode(10)).flatMap((line) => {
      const match = line.match(/^#{2,3} (.+)$/);
      if (!match) return [];
      return [
        {
          id: subtopicId(page, index++),
          title: match[1].replace(/^[0-9]+[.] /, "").replace(/[*]/g, ""),
          page,
        },
      ];
    });
  });
}

function LessonText({
  source,
  pageIndex,
  subjectSlug,
  topicSlug,
  highlightTerm,
  userHighlights,
  glossaryEntries,
}: {
  source: string;
  pageIndex?: number;
  subjectSlug?: string;
  topicSlug?: string;
  highlightTerm?: string;
  userHighlights?: readonly UserHighlight[];
  glossaryEntries?: readonly GlossaryEntry[];
}) {
  const glossaryCtx: GlossaryMatchCtx | undefined =
    glossaryEntries && glossaryEntries.length > 0 && pageIndex !== undefined
      ? { entries: glossaryEntries, used: new Set<string>(), maxPerPage: 7 }
      : undefined;
  const blocks = source
    .trim()
    .replace(/^(#{1,3} [^\n]+)\n(?!\s*\n)/gm, "$1\n\n")
    .replace(/^(Fórmula: [^\n]+)\n/gm, "$1\n\n")
    .replace(/^(Onde: [^\n]+)\n(?!\s*\n)/gm, "$1\n\n")
    .split(/\n\s*\n/);
  let headingIndex = 0;

  // Mapeia cada seção (## / ###) em 2 passagens:
  // 1) Primeiro casa exatamente pelo título da seção (ex.: "## Mitose" -> Mitose, "## Meiose" -> Meiose, "## Tradução" -> Tradução);
  // 2) Depois, apenas nas seções ainda sem ilustração, faz fallback pelo corpo do texto sem roubar animações já reservadas.
  const visualAfterBlock = new Map<number, InlineVisualId>();
  if (pageIndex !== undefined && subjectSlug) {
    const sections: Array<{ headingText: string; sectionBody: string; insertTarget: number }> = [];
    for (let idx = 0; idx < blocks.length; idx++) {
      const b = blocks[idx];
      if (!/^#{2,3} /.test(b)) continue;
      const headingText = b.replace(/^#{2,3} /, "").trim();
      const sectionParts: string[] = [];
      let insertTarget = idx;
      let foundFirstParagraph = false;
      for (let j = idx + 1; j < blocks.length; j++) {
        const nextBlock = blocks[j];
        if (/^#{1,3} /.test(nextBlock)) break;
        sectionParts.push(nextBlock);
        if (
          !foundFirstParagraph &&
          !nextBlock.startsWith("Fórmula: ") &&
          !nextBlock.startsWith("OBRA: ") &&
          !nextBlock.startsWith("|")
        ) {
          insertTarget = j;
          foundFirstParagraph = true;
        }
      }
      sections.push({ headingText, sectionBody: sectionParts.join(" "), insertTarget });
    }

    const usedIds = new Set<InlineVisualId>();
    for (const sec of sections) {
      const matched = matchContextualVisual({
        subjectSlug,
        topicSlug,
        pageIndex,
        headingText: sec.headingText,
        sectionBody: sec.sectionBody,
        usedIds,
        matchMode: "heading",
      });
      if (matched) {
        visualAfterBlock.set(sec.insertTarget, matched);
      }
    }
    for (const sec of sections) {
      if (visualAfterBlock.has(sec.insertTarget)) continue;
      const matched = matchContextualVisual({
        subjectSlug,
        topicSlug,
        pageIndex,
        headingText: sec.headingText,
        sectionBody: sec.sectionBody,
        usedIds,
        matchMode: "body",
      });
      if (matched) {
        visualAfterBlock.set(sec.insertTarget, matched);
      }
    }
  }

  return (
    <div className="lesson-prose-root space-y-5 text-text-soft">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const contextualVisualId = visualAfterBlock.get(i);
        const renderWithVisual = (node: ReactNode) =>
          contextualVisualId ? (
            <div key={i} className="space-y-5">
              {node}
              <div
                className="lab-dark-surface rounded-2xl"
                onClickCapture={() => recordVisualExplored(`inline:${contextualVisualId}`)}
              >
                <InlineConceptVisual id={contextualVisualId} />
              </div>
            </div>
          ) : (
            node
          );

        if (block.startsWith("OBRA: ")) {
          const [title, ...description] = lines;
          return renderWithVisual(
            <article
              key={i}
              className="rounded-r-xl border-l-[3px] px-5 py-4 transition-colors"
              style={{
                borderColor: "var(--accent)",
                background:
                  "linear-gradient(90deg, color-mix(in srgb, var(--accent) 20%, transparent) 0%, color-mix(in srgb, var(--accent) 8%, transparent) 24%, transparent 52%)",
                boxShadow: "inset 4px 0 16px -8px var(--accent-glow)",
              }}
            >
              <h3 className="text-lg font-semibold text-text">
                {inline(title.slice(6), highlightTerm)}
              </h3>
              <p className="mt-2 text-body leading-relaxed text-text-soft">
                {inline(description.join(" ").replace(/^Resumo:\s*/, ""), highlightTerm)}
              </p>
            </article>,
          );
        }
        if (/^# /.test(block)) return null;
        if (/^## /.test(block)) {
          const title = block.slice(3);
          const id =
            pageIndex === undefined
              ? undefined
              : subtopicId(pageIndex, headingIndex++);
          return renderWithVisual(
            <h2
              id={id}
              tabIndex={-1}
              key={i}
              className="flex scroll-mt-28 items-center gap-3 pt-4 font-display text-h2 text-text focus:outline-none"
            >
              <span
                aria-hidden="true"
                className="h-5 w-1 shrink-0 rounded-full"
                style={{
                  backgroundColor: "var(--accent)",
                  boxShadow: "0 0 10px var(--accent-glow)",
                }}
              />
              <span>{inline(title, highlightTerm)}</span>
            </h2>,
          );
        }
        if (/^### /.test(block)) {
          const title = block.slice(4);
          const id =
            pageIndex === undefined
              ? undefined
              : subtopicId(pageIndex, headingIndex++);
          return renderWithVisual(
            <h3
              id={id}
              tabIndex={-1}
              key={i}
              className="scroll-mt-28 pt-2 text-h3 text-text focus:outline-none"
            >
              {inline(title, highlightTerm)}
            </h3>,
          );
        }
        if (block.startsWith("Fórmula: ")) {
          const rawFormula = block.slice(9);
          const { expr, note } = splitFormulaAndNote(rawFormula);
          const katexHtml = renderFormulaKatex(expr);
          return renderWithVisual(
            <div
              key={i}
              className="relative overflow-x-auto rounded-xl border bg-surface-2 px-5 py-4 text-center text-lg leading-relaxed text-text shadow-card"
              style={{
                borderColor: "color-mix(in srgb, var(--accent) 30%, var(--line))",
              }}
              aria-label="Fórmula"
            >
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                Fórmula
              </span>
              {katexHtml ? (
                <div
                  className="katex-formula-wrap text-text"
                  dangerouslySetInnerHTML={{ __html: katexHtml }}
                />
              ) : (
                <div className="font-medium text-text">{inline(expr, highlightTerm)}</div>
              )}
              {note ? (
                <p className="mt-2 border-t border-line/60 pt-2 text-xs leading-relaxed text-text-muted">
                  {inline(note, highlightTerm)}
                </p>
              ) : null}
            </div>,
          );
        }
        if (lines.every((line) => /^\|/.test(line))) {
          const rows = lines
            .filter((line) => !/^\|\s*:?-+/.test(line))
            .map((line) =>
              line
                .split("|")
                .slice(1, -1)
                .map((cell) => cell.trim()),
            );
          return renderWithVisual(
            <div
              key={i}
              className="overflow-x-auto rounded-xl border border-line-strong/80 bg-surface shadow-card"
            >
              <table className="lesson-table w-full text-left text-sm">
                <thead>
                  <tr>
                    {rows[0].map((cell, j) => (
                      <th
                        key={j}
                        scope="col"
                        className="border-b border-line-strong/80 px-4 py-3 font-semibold text-text"
                        style={{
                          backgroundColor:
                            "color-mix(in srgb, var(--accent) 9%, var(--surface-2))",
                        }}
                      >
                        {inline(cell, highlightTerm)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(1).map((row, j) => (
                    <tr key={j}>
                      {row.map((cell, k) => (
                        <td
                          key={k}
                          className="border-b border-line/80 px-4 py-3 leading-relaxed [tr:last-child>&]:border-b-0"
                        >
                          {inline(cell, highlightTerm)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>,
          );
        }
        if (lines.every((line) => /^\d+\.\s/.test(line))) {
          return renderWithVisual(
            <ol
              key={i}
              className="list-decimal space-y-2.5 pl-6 marker:font-semibold marker:text-[var(--accent-text)]"
            >
              {lines.map((line, j) => (
                <li key={j} className="pl-1">
                  {inline(line.replace(/^\d+\.\s/, ""), highlightTerm, userHighlights, glossaryCtx)}
                </li>
              ))}
            </ol>,
          );
        }
        if (lines.every((line) => /^-\s/.test(line))) {
          return renderWithVisual(
            <ul
              key={i}
              className="list-disc space-y-2.5 pl-5 marker:text-[var(--accent-soft)]"
            >
              {lines.map((line, j) => (
                <li key={j} className="pl-1">
                  {inline(line.slice(2), highlightTerm, userHighlights, glossaryCtx)}
                </li>
              ))}
            </ul>,
          );
        }
        if (lines.every((line) => /^>\s?/.test(line))) {
          const quoteText = lines.map((line) => line.replace(/^>\s?/, "")).join(" ").trim();
          return renderWithVisual(
            <blockquote
              key={i}
              className="rounded-r-xl border-l-[3px] border-[var(--accent)] bg-surface/80 px-5 py-3.5 font-display italic text-text shadow-hair"
            >
              {inline(quoteText, highlightTerm, userHighlights)}
            </blockquote>,
          );
        }
        const trimmedBlock = block.trim();
        if (
          trimmedBlock.startsWith("$$") &&
          trimmedBlock.endsWith("$$") &&
          trimmedBlock.length > 4 &&
          trimmedBlock.indexOf("$$", 2) === trimmedBlock.length - 2
        ) {
          const displayHtml = renderRawLatexDisplay(trimmedBlock.slice(2, -2));
          if (displayHtml) {
            return renderWithVisual(
              <div
                key={i}
                className="katex-display-block my-2 overflow-x-auto rounded-xl border border-line/75 bg-surface-2/80 px-4 py-3 text-center text-text shadow-hair"
                aria-label="Equação matemática"
              >
                <div
                  className="katex-formula-wrap text-text"
                  dangerouslySetInnerHTML={{ __html: displayHtml }}
                />
              </div>,
            );
          }
        }
        const joinedParagraph = lines.join(" ").replace(/\s+$/, "");
        if (joinedParagraph.includes("$$") && /\$\$[\s\S]+?\$\$/.test(joinedParagraph)) {
          const segments = joinedParagraph.split(/(\$\$[\s\S]+?\$\$)/g);
          return renderWithVisual(
            <div key={i} className="space-y-3">
              {segments.map((seg, sIdx) => {
                const tSeg = seg.trim();
                if (!tSeg) return null;
                if (tSeg.startsWith("$$") && tSeg.endsWith("$$") && tSeg.length > 4) {
                  const html = renderRawLatexDisplay(tSeg.slice(2, -2));
                  if (html) {
                    return (
                      <div
                        key={sIdx}
                        className="katex-display-block overflow-x-auto rounded-xl border border-line/75 bg-surface-2/80 px-4 py-3 text-center text-text shadow-hair"
                        aria-label="Equação matemática"
                      >
                        <div
                          className="katex-formula-wrap text-text"
                          dangerouslySetInnerHTML={{ __html: html }}
                        />
                      </div>
                    );
                  }
                }
                return (
                  <p key={sIdx}>
                    {inline(tSeg, highlightTerm, userHighlights, glossaryCtx)}
                  </p>
                );
              })}
            </div>,
          );
        }
        const calloutMatch = joinedParagraph.match(
          /^\*\*(Pegadinha[^*]{0,36}|Atenção[^*]{0,30}|Cuidado[^*]{0,30}|Erro comum[^*]{0,30}|Analogia[^*]{0,30}|Intuição[^*]{0,30}|Na prática[^*]{0,30}|Exemplo resolvido[^*]{0,36}|Exemplo[^*]{0,30}|Resumo[^*]{0,30}|Em síntese[^*]{0,30}|Dica[^*]{0,30})\s*:?\*\*\s*:?\s+([\s\S]+)$/i,
        );
        if (calloutMatch) {
          const labelRaw = calloutMatch[1].replace(/:$/, "").trim();
          const bodyRaw = calloutMatch[2].trim();
          const normLabel = labelRaw
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
          const isWarning = /^(pegadinha|atencao|cuidado|erro)/.test(normLabel);
          const isAnalogy = /^(analogia|intuicao|na pratica)/.test(normLabel);
          const isSummary = /^(resumo|em sintese|dica)/.test(normLabel);
          const boxClass = isWarning
            ? "border-danger/35 bg-danger/[0.07]"
            : isAnalogy
              ? "border-exatas/35 bg-exatas/[0.07]"
              : isSummary
                ? "border-naturezas/35 bg-naturezas/[0.07]"
                : "border-humanas/35 bg-humanas/[0.07]";
          const labelColor = isWarning
            ? "text-[#fca5a5]"
            : isAnalogy
              ? "text-[#bae6fd]"
              : isSummary
                ? "text-[#a7f3d0]"
                : "text-[#c4b5fd]";
          return renderWithVisual(
            <aside
              key={i}
              className={`rounded-xl border ${boxClass} px-4 py-3.5 shadow-hair`}
            >
              <p
                className={`mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.07em] ${labelColor}`}
              >
                {isWarning ? (
                  <AlertTriangle size={13} aria-hidden="true" />
                ) : isAnalogy ? (
                  <Lightbulb size={13} aria-hidden="true" />
                ) : isSummary ? (
                  <Sparkles size={13} aria-hidden="true" />
                ) : (
                  <FlaskConical size={13} aria-hidden="true" />
                )}
                <span>{labelRaw}</span>
              </p>
              <p className="leading-relaxed text-text-soft">
                {inline(bodyRaw, highlightTerm, userHighlights, glossaryCtx)}
              </p>
            </aside>,
          );
        }
        return renderWithVisual(
          <p key={i}>
            {inline(joinedParagraph, highlightTerm, userHighlights, glossaryCtx)}
          </p>,
        );
      })}
    </div>
  );
}

const AREA_DOT: Record<CatalogLessonItem["areaId"], string> = {
  humanas: "bg-humanas",
  exatas: "bg-exatas",
  naturezas: "bg-naturezas",
  outros: "bg-outros",
};

const RELATED_STOPWORDS = new Set([
  "para",
  "como",
  "mais",
  "menos",
  "sobre",
  "entre",
  "pelo",
  "pela",
  "pelos",
  "pelas",
  "numa",
  "neste",
  "nesta",
  "deste",
  "desta",
  "esse",
  "essa",
  "isso",
  "qual",
  "quais",
  "onde",
  "quando",
  "porque",
  "seus",
  "suas",
  "tudo",
  "cada",
  "outro",
  "outra",
  "outros",
  "outras",
  "parte",
  "tema",
  "temas",
  "aula",
  "aulas",
  "topico",
  "topicos",
  "estudo",
  "estudos",
  "conceito",
  "conceitos",
  "introducao",
  "resumo",
  "revisao",
  "conclusao",
  "curiosidades",
  "atualidades",
  "vestibular",
  "vestibulares",
  "questoes",
  "exercicios",
  "enem",
  "principais",
  "formas",
  "tipos",
  "relacao",
  "relacoes",
  "processo",
  "processos",
  "sistema",
  "sistemas",
  "historia",
  "contexto",
]);

function normalizeHref(href: string): string {
  const clean = href.split("?")[0].split("#")[0];
  return clean.endsWith("/") ? clean : `${clean}/`;
}

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function extractKeywords(text: string): string[] {
  return normalizeSearchText(text)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 4 && !RELATED_STOPWORDS.has(token));
}

function buildStemSet(tokens: string[]): Set<string> {
  const stems = new Set<string>();
  for (const token of tokens) {
    if (token.length >= 6) {
      stems.add(token.slice(0, 6));
    }
  }
  return stems;
}

function scoreKeywordAffinity(
  candidate: CatalogLessonItem,
  titleTokens: Set<string>,
  titleStems: Set<string>,
  contextTokens: Set<string>,
  contextStems: Set<string>,
): number {
  let score = 0;
  const seen = new Set<string>();

  const evalTokens = (tokens: string[], baseWeight: number) => {
    for (const token of tokens) {
      if (seen.has(token)) continue;
      const stem = token.length >= 6 ? token.slice(0, 6) : "";
      if (titleTokens.has(token)) {
        score += baseWeight * 2.2;
        seen.add(token);
      } else if (contextTokens.has(token)) {
        score += baseWeight;
        seen.add(token);
      } else if (stem && titleStems.has(stem)) {
        score += baseWeight * 1.4;
        seen.add(token);
      } else if (stem && contextStems.has(stem)) {
        score += baseWeight * 0.7;
        seen.add(token);
      }
    }
  };

  evalTokens(extractKeywords(candidate.title), 3);
  evalTokens(extractKeywords(candidate.description), 1.5);
  return score;
}

function findRelatedLessons(
  pathname: string,
  subtopics: readonly LessonSubtopic[],
  previousHref?: string,
  nextHref?: string,
): CatalogLessonItem[] {
  if (!pathname) return [];

  const currentLesson = getCatalogLessonByHref(pathname);
  const excludedHrefs = new Set<string>([normalizeHref(pathname)]);
  if (previousHref) excludedHrefs.add(normalizeHref(previousHref));
  if (nextHref) excludedHrefs.add(normalizeHref(nextHref));

  const titleTokenList = extractKeywords(currentLesson?.title ?? "");
  const contextTokenList = [
    ...titleTokenList,
    ...extractKeywords(currentLesson?.description ?? ""),
    ...subtopics.flatMap((item) => extractKeywords(item.title)),
  ];

  const titleTokens = new Set(titleTokenList);
  const titleStems = buildStemSet(titleTokenList);
  const contextTokens = new Set(contextTokenList);
  const contextStems = buildStemSet(contextTokenList);

  const sameSubjectScored: Array<{ lesson: CatalogLessonItem; score: number }> = [];
  const crossSubjectScored: Array<{ lesson: CatalogLessonItem; score: number }> = [];

  for (const candidate of ALL_CATALOG_LESSONS) {
    if (excludedHrefs.has(normalizeHref(candidate.href))) continue;

    const affinity = scoreKeywordAffinity(
      candidate,
      titleTokens,
      titleStems,
      contextTokens,
      contextStems,
    );

    if (currentLesson && candidate.subjectSlug === currentLesson.subjectSlug) {
      const sameYearBonus =
        currentLesson.year && candidate.year === currentLesson.year ? 0.5 : 0;
      sameSubjectScored.push({ lesson: candidate, score: affinity + sameYearBonus });
    } else if (affinity > 0) {
      crossSubjectScored.push({ lesson: candidate, score: affinity });
    }
  }

  const byScoreDesc = (
    a: { lesson: CatalogLessonItem; score: number },
    b: { lesson: CatalogLessonItem; score: number },
  ) => b.score - a.score || a.lesson.title.localeCompare(b.lesson.title, "pt-BR");

  sameSubjectScored.sort(byScoreDesc);
  crossSubjectScored.sort(byScoreDesc);

  // Pick up to 3 interdisciplinary lessons (preferring distinct subjects) + up to 3 from same subject.
  const pickedCross: CatalogLessonItem[] = [];
  const usedCrossSubjects = new Set<string>();
  for (const item of crossSubjectScored) {
    if (pickedCross.length >= 3) break;
    if (!usedCrossSubjects.has(item.lesson.subjectSlug)) {
      pickedCross.push(item.lesson);
      usedCrossSubjects.add(item.lesson.subjectSlug);
    }
  }
  if (pickedCross.length < 3) {
    for (const item of crossSubjectScored) {
      if (pickedCross.length >= 3) break;
      if (!pickedCross.includes(item.lesson)) {
        pickedCross.push(item.lesson);
      }
    }
  }

  const targetCount = 6;
  const sameSubjectTarget = Math.max(3, targetCount - pickedCross.length);
  const pickedSame = sameSubjectScored
    .slice(0, sameSubjectTarget)
    .map((item) => item.lesson);

  const combined: CatalogLessonItem[] = [...pickedSame, ...pickedCross];

  // Fill up to 4 minimum if needed from remaining cross-subject affinity or same-area catalog.
  if (combined.length < 4) {
    const pickedHrefs = new Set(combined.map((item) => item.href));
    for (const item of crossSubjectScored) {
      if (combined.length >= 4) break;
      if (!pickedHrefs.has(item.lesson.href)) {
        combined.push(item.lesson);
        pickedHrefs.add(item.lesson.href);
      }
    }
    if (combined.length < 4 && currentLesson) {
      for (const candidate of ALL_CATALOG_LESSONS) {
        if (combined.length >= 4) break;
        if (
          candidate.areaId === currentLesson.areaId &&
          !excludedHrefs.has(normalizeHref(candidate.href)) &&
          !pickedHrefs.has(candidate.href)
        ) {
          combined.push(candidate);
          pickedHrefs.add(candidate.href);
        }
      }
    }
  }

  return combined.slice(0, targetCount);
}

export function LessonReader({
  pages,
  credits,
  subjectSlug,
  topicSlug,
  visualLab,
  nextTopic,
  previousTopic,
}: LessonReaderProps) {
  const pathname = usePathname() ?? "";
  const reduceMotion = useReducedMotion();
  const { isCompleted, toggle, totalCompleted, getLessonPageProgress } = useStudyProgress();
  const { prefs, updatePrefs } = useReadingPreferences();
  const { highlights: lessonHighlights } = useUserHighlights(pathname);
  const completed = isCompleted(pathname);
  const lessonPageProgress = getLessonPageProgress(pathname);
  const [justRewarded, setJustRewarded] = useState(false);
  const [rewardToastOpen, setRewardToastOpen] = useState(false);
  const [showDock, setShowDock] = useState(false);
  const [subtopicsOpen, setSubtopicsOpen] = useState(true);
  const [subtopicQuery, setSubtopicQuery] = useState("");
  const [showLabOnLaterPage, setShowLabOnLaterPage] = useState(false);
  const [resumePageOffer, setResumePageOffer] = useState<number | null>(null);
  const [audioOpen, setAudioOpen] = useState(false);
  const [highlightsOpen, setHighlightsOpen] = useState(false);
  const [activeTocId, setActiveTocId] = useState("");
  const [glossaryEntries, setGlossaryEntries] = useState<readonly GlossaryEntry[]>([]);
  const toastTimer = useRef<number | null>(null);

  const isContinuous = prefs.layoutMode === "continuous" && pages.length > 1;
  const currentMeta = useMemo(() => getCatalogLessonByHref(pathname), [pathname]);
  const cleanKey = pathname.replace(/^\/+|\/+$/g, "");
  const resolvedHref =
    currentMeta?.href ?? (pathname.endsWith("/") ? pathname : `${pathname}/`);
  const resolvedSubject = currentMeta?.subjectName ?? "Estudo";
  const resolvedTitle = currentMeta?.title ?? "Aula atual";

  // Carrega o índice do glossário sob demanda após a hidratação (0 KB de impacto no First Load JS)
  useEffect(() => {
    let alive = true;
    import("@/lib/glossary-index.json")
      .then((mod) => {
        if (alive && Array.isArray(mod.default)) {
          setGlossaryEntries(mod.default as GlossaryEntry[]);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const crossGlossaryEntries = useMemo(
    () => glossaryEntries.filter((entry) => entry.href !== resolvedHref),
    [glossaryEntries, resolvedHref],
  );

  const readingMinutes = useMemo(() => {
    const words = pages.join(" ").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.round(words / 190));
  }, [pages]);

  useEffect(() => {
    setSubtopicQuery("");
    if (pathname) {
      recordVisitedLesson(pathname);
    }
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setShowDock(window.scrollY > 340);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const [page, setPage] = useState(0);
  const [highlightTerm, setHighlightTerm] = useState("");
  const [highlightFading, setHighlightFading] = useState(false);
  const [highlightCount, setHighlightCount] = useState(0);
  const [activeHitIndex, setActiveHitIndex] = useState(0);
  const lessonBodyRef = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [changed, setChanged] = useState(false);
  const [destination, setDestination] = useState<{
    page: number;
    hash: string;
  } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawPage = params.get("page");
    const rawQ = (params.get("q") ?? "").trim();
    let target = 0;

    if (rawPage !== null) {
      const requested = Number(rawPage);
      if (Number.isInteger(requested) && requested >= 0 && requested < pages.length) {
        target = requested;
      }
    }

    if (rawQ.length >= 2) {
      setHighlightTerm(rawQ);
      const normQ = normalizeSearchText(rawQ);
      const pageHasTerm = (idx: number) =>
        normalizeSearchText(pages[idx] ?? "").includes(normQ);
      if (!pageHasTerm(target)) {
        const foundIdx = pages.findIndex((p) => normalizeSearchText(p).includes(normQ));
        if (foundIdx !== -1) target = foundIdx;
      }
    } else {
      setHighlightTerm("");
    }

    if (target !== 0) setPage(target);
    if (window.location.hash && rawQ.length < 2) {
      setDestination({
        page: target,
        hash: decodeURIComponent(window.location.hash.slice(1)),
      });
    }

    if (rawPage === null && rawQ.length < 2 && !window.location.hash && pathname) {
      const saved = readLessonPageProgress(pathname);
      if (saved && saved.lastPage > 0 && saved.lastPage < pages.length) {
        setResumePageOffer(saved.lastPage);
      } else {
        setResumePageOffer(null);
      }
    } else {
      setResumePageOffer(null);
    }
  }, [pages, pathname]);

  // Registra leitura página a página e concede +5 XP na primeira leitura de cada página
  useEffect(() => {
    if (!pathname || pages.length === 0) return;
    recordPageRead(pathname, page, pages.length);
  }, [pathname, page, pages.length]);

  // No modo Leitura Contínua, observa qual página e qual seção (##) estão visíveis na tela
  useEffect(() => {
    if (!isContinuous) return;
    const container = lessonBodyRef.current;
    if (!container) return;

    const pageNodes = Array.from(
      container.querySelectorAll<HTMLElement>("[data-continuous-page]"),
    );
    const headingNodes = Array.from(container.querySelectorAll<HTMLElement>("h2[id]"));

    const pageObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number((entry.target as HTMLElement).dataset.continuousPage);
          if (Number.isInteger(idx) && idx >= 0 && idx < pages.length) {
            setPage(idx);
            if (pathname) recordPageRead(pathname, idx, pages.length);
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.01 },
    );
    pageNodes.forEach((n) => pageObserver.observe(n));

    const tocObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveTocId(entry.target.id);
          }
        }
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0.01 },
    );
    headingNodes.forEach((n) => tocObserver.observe(n));

    return () => {
      pageObserver.disconnect();
      tocObserver.disconnect();
    };
  }, [isContinuous, pages.length, pathname]);

  // Rola exatamente até a linha marcada pelo marca-texto quando vindo da busca
  useEffect(() => {
    if (!highlightTerm) {
      setHighlightCount(0);
      setActiveHitIndex(0);
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      const container = lessonBodyRef.current;
      if (!container) return;
      const marks = Array.from(
        container.querySelectorAll<HTMLElement>('mark[data-search-hit="true"]'),
      );
      setHighlightCount(marks.length);
      if (marks.length === 0) return;
      const safeIdx = Math.min(activeHitIndex, marks.length - 1);
      marks.forEach((m, i) => {
        if (i === safeIdx) m.setAttribute("data-active-hit", "true");
        else m.removeAttribute("data-active-hit");
      });
      marks[safeIdx].scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [highlightTerm, page, activeHitIndex, reduceMotion]);

  const jumpHighlightHit = (delta: number) => {
    if (highlightCount <= 0) return;
    setActiveHitIndex((prev) => (prev + delta + highlightCount) % highlightCount);
  };

  const clearHighlight = () => {
    setHighlightTerm("");
    setHighlightFading(false);
    setHighlightCount(0);
    setActiveHitIndex(0);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("q")) {
        url.searchParams.delete("q");
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      }
    }
  };

  // Remove automaticamente o grifo amarelo da pesquisa após ~5 segundos (com fade suave) para não poluir a leitura
  useEffect(() => {
    if (!highlightTerm) {
      setHighlightFading(false);
      return;
    }
    setHighlightFading(false);
    const fadeTimer = window.setTimeout(() => {
      setHighlightFading(true);
    }, 4200);
    const clearTimer = window.setTimeout(() => {
      setHighlightTerm("");
      setHighlightFading(false);
      setHighlightCount(0);
      setActiveHitIndex(0);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (url.searchParams.has("q")) {
          url.searchParams.delete("q");
          window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
        }
      }
    }, 5000);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightTerm, activeHitIndex]);

  useEffect(() => {
    if (!destination || destination.page !== page) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(destination.hash);
      target?.scrollIntoView({ behavior: "auto", block: "start" });
      target?.focus({ preventScroll: true });
      setDestination(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [destination, page]);

  const subtopics = useMemo(() => getSubtopics(pages), [pages]);

  const filteredSubtopics = useMemo(() => {
    const normalizedQuery = normalizeSearchText(subtopicQuery.trim());
    const indexed = subtopics.map((item, index) => ({ item, index }));
    if (!normalizedQuery) return indexed;
    return indexed.filter(({ item }) => {
      const titleNorm = normalizeSearchText(item.title);
      const pageLabel = `p.${item.page + 1} pagina ${item.page + 1}`;
      return titleNorm.includes(normalizedQuery) || pageLabel.includes(normalizedQuery);
    });
  }, [subtopics, subtopicQuery]);

  const relatedLessons = useMemo(
    () => findRelatedLessons(pathname, subtopics, previousTopic?.href, nextTopic?.href),
    [pathname, subtopics, previousTopic?.href, nextTopic?.href],
  );

  useEffect(() => {
    if (changed) heading.current?.focus({ preventScroll: true });
  }, [page, changed]);

  const navigate = (next: number) => {
    const safeNext = Math.max(0, Math.min(pages.length - 1, next));
    setChanged(true);
    setPage(safeNext);
    setResumePageOffer(null);
    if (isContinuous) {
      const target = lessonBodyRef.current?.querySelector<HTMLElement>(
        `[data-continuous-page="${safeNext}"]`,
      );
      target?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
      return;
    }
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
    }
    heading.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const jumpToOutlineItem = (item: LessonOutlinePill) => {
    setChanged(true);
    setPage(item.page);
    setResumePageOffer(null);
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        const target = document.getElementById(item.id);
        if (!target) return;
        window.history.replaceState(window.history.state, "", "#" + item.id);
        target.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
        target.focus({ preventScroll: true });
      }),
    );
  };

  const handleToggleComplete = (event?: React.MouseEvent<HTMLButtonElement>) => {
    const nextState = toggle(pathname);
    if (nextState) {
      triggerSparkBurst(event?.clientX, event?.clientY);
      setJustRewarded(true);
      setRewardToastOpen(true);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setRewardToastOpen(false), 4500);
      window.setTimeout(() => setJustRewarded(false), 600);
    } else {
      setRewardToastOpen(false);
    }
  };

  const progressPct = Math.round(((page + 1) / Math.max(1, pages.length)) * 100);

  return (
    <section className="mt-8 w-full" aria-labelledby="lesson-title">
      {subtopics.length > 0 && (
        <nav
          aria-labelledby="lesson-subtopics-title"
          className="mb-7 w-full rounded-xl border border-line-strong/80 bg-surface-2/90 p-4 shadow-card md:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <ListTree
                size={16}
                aria-hidden="true"
                className="text-[var(--accent-text)]"
              />
              <h2
                id="lesson-subtopics-title"
                className="text-sm font-semibold text-text"
              >
                Subtópicos deste tema
              </h2>
              <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] tabular-nums text-text-muted">
                {subtopicQuery.trim()
                  ? `${filteredSubtopics.length}/${subtopics.length}`
                  : subtopics.length}
              </span>
              {pages.length >= 3 && (
                <span
                  className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums text-[var(--accent-text)]"
                  style={{
                    borderColor: "color-mix(in srgb, var(--accent) 32%, var(--line))",
                    backgroundColor: "color-mix(in srgb, var(--accent) 10%, var(--surface))",
                  }}
                >
                  {pages.length} páginas
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSubtopicsOpen((open) => !open)}
              aria-expanded={subtopicsOpen}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-xs border border-line px-2 text-xs text-text-muted transition-colors hover:bg-surface hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {subtopicsOpen ? (
                <>
                  Ocultar <ChevronUp size={13} aria-hidden="true" />
                </>
              ) : (
                <>
                  Ver lista <ChevronDown size={13} aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {subtopicsOpen && (
            <>
              {subtopics.length > 8 && (
                <div className="relative mt-3">
                  <Search
                    size={14}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                  />
                  <input
                    type="text"
                    inputMode="search"
                    value={subtopicQuery}
                    onChange={(event) => setSubtopicQuery(event.target.value)}
                    placeholder="Filtrar seção nesta aula..."
                    aria-label="Filtrar seção nesta aula"
                    className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-8 text-xs text-text placeholder:text-text-muted transition-colors focus:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:shadow-focus"
                  />
                  {subtopicQuery && (
                    <button
                      type="button"
                      onClick={() => setSubtopicQuery("")}
                      aria-label="Limpar filtro de seções"
                      className="absolute right-1.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              {filteredSubtopics.length > 0 ? (
                <ol className="mt-3 grid max-h-64 grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
                  {filteredSubtopics.map(({ item, index }) => {
                    const isCurrentPage = item.page === page;
                    return (
                      <li key={item.id}>
                        <a
                          href={"#" + item.id}
                          onClick={(event) => {
                            event.preventDefault();
                            setChanged(true);
                            setPage(item.page);
                            window.requestAnimationFrame(() =>
                              window.requestAnimationFrame(() => {
                                const target = document.getElementById(item.id);
                                if (!target) return;
                                window.history.replaceState(
                                  window.history.state,
                                  "",
                                  "#" + item.id,
                                );
                                target.scrollIntoView({
                                  behavior: reduceMotion ? "auto" : "smooth",
                                  block: "start",
                                });
                                target.focus({ preventScroll: true });
                              }),
                            );
                          }}
                          className={`group flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                            isCurrentPage
                              ? "bg-surface text-text"
                              : "text-text-soft hover:bg-surface hover:text-text"
                          }`}
                        >
                          <span className="min-w-0 truncate">
                            <span className="mr-2 text-xs tabular-nums text-[var(--accent-text)]">
                              {index + 1}.
                            </span>
                            {item.title}
                          </span>
                          {pages.length > 1 && (
                            <span className="shrink-0 rounded-full border border-line px-1.5 py-0.5 text-[10px] tabular-nums text-text-muted">
                              P.{item.page + 1}
                            </span>
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="mt-3 rounded-lg border border-line/70 bg-surface px-3 py-2.5 text-xs text-text-muted">
                  Nenhuma seção encontrada para &ldquo;{subtopicQuery.trim()}&rdquo;.
                </p>
              )}
            </>
          )}
        </nav>
      )}

      {visualLab ? (
        page === 0 || showLabOnLaterPage ? (
          <div className="mb-7 w-full space-y-2">
            {page > 0 ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowLabOnLaterPage(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Ocultar laboratório geral <ChevronUp size={13} aria-hidden="true" />
                </button>
              </div>
            ) : null}
            <div
              className="lab-dark-surface rounded-2xl"
              onClickCapture={() => {
                if (pathname) recordVisualExplored(`lab:${pathname}`);
              }}
            >
              {visualLab}
            </div>
          </div>
        ) : (
          <div className="mb-6 flex justify-center">
            <button
              type="button"
              onClick={() => setShowLabOnLaterPage(true)}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-2 px-4 py-2 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
            >
              <FlaskConical size={14} aria-hidden="true" />
              Reabrir laboratório interativo deste tema
              <ChevronDown size={13} aria-hidden="true" />
            </button>
          </div>
        )
      ) : null}

      <ReadingComfortBar
        prefs={prefs}
        onUpdate={updatePrefs}
        totalPages={pages.length}
        audioOpen={audioOpen}
        onToggleAudio={() => setAudioOpen((prev) => !prev)}
        highlightsCount={lessonHighlights.length}
        highlightsOpen={highlightsOpen}
        onToggleHighlights={() => setHighlightsOpen((prev) => !prev)}
      />

      {audioOpen ? (
        <PassiveAudioPlayer
          containerRef={lessonBodyRef}
          contentKey={`${pathname}:${isContinuous ? "all" : page}`}
          onClose={() => setAudioOpen(false)}
        />
      ) : null}

      {highlightsOpen ? (
        <LessonHighlightsDrawer
          highlights={lessonHighlights}
          onJumpPage={(idx) => navigate(idx)}
          onClose={() => setHighlightsOpen(false)}
        />
      ) : null}

      <div className="mb-6 rounded-xl border border-line bg-surface/70 p-4 shadow-hair">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--accent-text)]" aria-live="polite">
                Página {page + 1} de {pages.length} · {progressPct}% da leitura
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] tabular-nums text-text-muted">
                <Clock size={11} aria-hidden="true" />
                ~{readingMinutes} min
              </span>
            </div>
            <h2
              id="lesson-title"
              ref={heading}
              tabIndex={-1}
              className="mt-1 scroll-mt-24 font-display text-h2 text-text focus:outline-none"
            >
              Conteúdo do tópico
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggleComplete}
            aria-pressed={completed}
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-[transform,background-color,border-color,color,box-shadow] duration-base focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
              justRewarded ? "reward-pop" : ""
            } ${
              completed
                ? "border-naturezas/50 bg-naturezas/15 text-[#a7f3d0] shadow-[0_0_20px_-6px_rgba(16,185,129,0.45)]"
                : "border-line-ui bg-surface-2 text-text-soft hover:border-line-strong hover:bg-surface-3 hover:text-text"
            }`}
          >
            {completed ? (
              <>
                <CheckCircle2 size={15} aria-hidden="true" className="text-naturezas" />
                Aula concluída
              </>
            ) : (
              <>
                <Circle size={14} aria-hidden="true" className="text-text-muted" />
                Concluir aula
              </>
            )}
          </button>
        </div>

        {pages.length > 1 && (
          <div
            role="group"
            aria-label="Progresso por página da aula"
            className="mt-3.5 flex items-center gap-1.5"
          >
            {pages.map((_, idx) => {
              const reached = idx <= page;
              const current = idx === page;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => navigate(idx)}
                  aria-label={`Ir para página ${idx + 1} de ${pages.length}`}
                  aria-current={current ? "step" : undefined}
                  className="group relative flex h-5 flex-1 items-center focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <span className="block h-2 w-full overflow-hidden rounded-full bg-surface-3 transition-transform group-hover:scale-y-125">
                    <span
                      className="block h-full w-full rounded-full transition-transform duration-fast ease-out-expo"
                      style={{
                        transform: reached ? "scaleX(1)" : "scaleX(0)",
                        transformOrigin: "left",
                        backgroundColor: "var(--accent)",
                        opacity: current ? 1 : 0.65,
                        boxShadow: current ? "0 0 10px var(--accent-glow)" : "none",
                      }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {highlightTerm ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/45 bg-amber-400/12 px-4 py-2.5 text-xs text-amber-100 shadow-card"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Search size={14} aria-hidden="true" className="text-amber-300" />
            <span>
              Destacando <strong className="rounded bg-amber-300/25 px-1.5 py-0.5 text-amber-100">{highlightTerm}</strong>
              {highlightCount > 0
                ? ` · ocorrência ${activeHitIndex + 1} de ${highlightCount} nesta página`
                : " · termo pesquisado"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {highlightCount > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => jumpHighlightHit(-1)}
                  aria-label="Ocorrência anterior"
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-amber-300/40 bg-surface/80 px-2 text-[11px] font-semibold text-amber-100 hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <ChevronUp size={13} aria-hidden="true" /> Anterior
                </button>
                <button
                  type="button"
                  onClick={() => jumpHighlightHit(1)}
                  aria-label="Próxima ocorrência"
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-amber-300/40 bg-surface/80 px-2 text-[11px] font-semibold text-amber-100 hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Próxima <ChevronDown size={13} aria-hidden="true" />
                </button>
              </>
            ) : null}
            <button
              type="button"
              onClick={clearHighlight}
              aria-label="Limpar destaque da busca"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-surface/80 px-2 text-[11px] text-text-soft hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X size={12} aria-hidden="true" /> Limpar
            </button>
          </div>
        </div>
      ) : null}

      {resumePageOffer !== null && resumePageOffer !== page ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-4 py-2.5 text-xs text-text shadow-hair"
        >
          <span className="inline-flex items-center gap-2">
            <Sparkles size={14} aria-hidden="true" className="text-[var(--accent-text)]" />
            <span>
              Você parou na{" "}
              <strong className="font-semibold text-[var(--accent-text)]">
                página {resumePageOffer + 1} de {pages.length}
              </strong>
              .
            </span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(resumePageOffer)}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-text px-2.5 text-[11px] font-semibold text-inverse transition-colors hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus"
            >
              Retomar agora <ArrowRight size={12} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setResumePageOffer(null)}
              aria-label="Dispensar aviso de retomada"
              className="grid h-7 w-7 place-items-center rounded-md text-text-muted hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {page === 0 || isContinuous ? (
        <LessonQuickSummaryCard
          pages={pages}
          outlinePills={subtopics}
          readPagesCount={Math.max(1, lessonPageProgress?.readPages.length ?? 1)}
          readingMinutes={readingMinutes}
          onJumpToSection={jumpToOutlineItem}
        />
      ) : null}

      {isContinuous ? (
        <div
          ref={lessonBodyRef}
          data-search-fading={highlightFading ? "true" : undefined}
          className="space-y-12"
        >
          {pages.map((pageSource, idx) => (
            <div
              key={idx}
              data-continuous-page={idx}
              className={idx > 0 ? "scroll-mt-24 border-t border-line pt-10" : "scroll-mt-24"}
            >
              {idx > 0 ? (
                <div className="mb-5 flex items-center gap-3">
                  <span className="rounded-full border border-line-strong bg-surface-2 px-3 py-1 font-mono text-[11px] font-semibold tabular-nums text-[var(--accent-text)]">
                    Página {idx + 1} de {pages.length}
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 bg-line" />
                </div>
              ) : null}
              <LessonText
                source={pageSource}
                pageIndex={idx}
                subjectSlug={subjectSlug}
                topicSlug={topicSlug}
                highlightTerm={highlightTerm}
                userHighlights={lessonHighlights}
                glossaryEntries={crossGlossaryEntries}
              />
              {cleanKey ? (
                <PageIntuitionCheckpoint
                  lessonKey={cleanKey}
                  subjectName={resolvedSubject}
                  topicTitle={resolvedTitle}
                  href={resolvedHref}
                  pages={pages}
                  pageIndex={idx}
                  onGoNextPage={idx < pages.length - 1 ? () => navigate(idx + 1) : undefined}
                />
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div
            key={page}
            ref={lessonBodyRef}
            data-search-fading={highlightFading ? "true" : undefined}
            className="lesson-page-enter"
          >
            <LessonText
              source={pages[page]}
              pageIndex={page}
              subjectSlug={subjectSlug}
              topicSlug={topicSlug}
              highlightTerm={highlightTerm}
              userHighlights={lessonHighlights}
              glossaryEntries={crossGlossaryEntries}
            />
          </div>

          {cleanKey ? (
            <PageIntuitionCheckpoint
              lessonKey={cleanKey}
              subjectName={resolvedSubject}
              topicTitle={resolvedTitle}
              href={resolvedHref}
              pages={pages}
              pageIndex={page}
              onGoNextPage={page < pages.length - 1 ? () => navigate(page + 1) : undefined}
            />
          ) : null}
        </>
      )}

      <SelectionHighlighterTooltip
        containerRef={lessonBodyRef}
        href={resolvedHref}
        subjectName={resolvedSubject}
        topicTitle={resolvedTitle}
        activePageIndex={page}
      />

      {isContinuous && subtopics.length > 0 ? (
        <aside
          aria-label="Índice sincronizado da aula"
          className="fixed right-5 top-24 z-30 hidden max-h-[68vh] w-52 overflow-y-auto rounded-xl border border-line bg-surface/90 p-3 shadow-card backdrop-blur-md min-[1360px]:block"
        >
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
            Nesta aula
          </p>
          <ol className="space-y-1">
            {subtopics.map((item) => {
              const active = activeTocId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={"#" + item.id}
                    onClick={(e) => {
                      e.preventDefault();
                      jumpToOutlineItem(item);
                    }}
                    className={`block truncate rounded-md px-2 py-1 text-[11px] leading-snug transition-colors ${
                      active
                        ? "bg-surface-2 font-semibold text-[var(--accent-text)]"
                        : "text-text-muted hover:bg-surface-2/60 hover:text-text"
                    }`}
                  >
                    {item.title}
                  </a>
                </li>
              );
            })}
          </ol>
        </aside>
      ) : null}

      {cleanKey ? (
        <div className="mt-6">
          <LessonFlashcards
            lessonKey={cleanKey}
            subjectName={resolvedSubject}
            topicTitle={resolvedTitle}
            href={resolvedHref}
            pages={pages}
          />
        </div>
      ) : null}

      <div className="mt-10 border-t border-line pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => dialog.current?.showModal()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line-ui bg-surface px-4 text-sm font-semibold text-text transition-[background-color,transform,border-color] duration-base hover:border-line-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
          >
            <BookOpen size={17} aria-hidden="true" /> Créditos
          </button>

          {!isContinuous && page > 0 && (
            <button
              type="button"
              onClick={() => navigate(page - 1)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line-ui bg-surface px-4 text-sm font-semibold text-text transition-[background-color,transform] duration-base hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
            >
              <ArrowLeft size={17} aria-hidden="true" /> Página anterior
            </button>
          )}

          {!isContinuous && page < pages.length - 1 ? (
            <button
              type="button"
              onClick={() => navigate(page + 1)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair transition-[background-color,transform] duration-base hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
            >
              Próxima página <ArrowRight size={17} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleToggleComplete}
              aria-pressed={completed}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-5 text-sm font-semibold transition-[transform,background-color,border-color,color] duration-base focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] ${
                justRewarded ? "reward-pop" : ""
              } ${
                completed
                  ? "border-naturezas/50 bg-naturezas/15 text-[#a7f3d0]"
                  : "border-transparent bg-text text-inverse hover:bg-text/90"
              }`}
            >
              {completed ? (
                <>
                  <Sparkles size={17} aria-hidden="true" className="text-naturezas" />
                  Aula concluída!
                </>
              ) : (
                <>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Concluir esta aula
                </>
              )}
            </button>
          )}

          <span className="ml-auto text-sm tabular-nums text-text-muted">
            Página {page + 1} de {pages.length}
          </span>
        </div>

        {relatedLessons.length > 0 && (
          <aside
            aria-labelledby="see-also-encyclopedia-title"
            className="mt-6 rounded-xl border border-line bg-surface/75 p-4 shadow-hair md:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass
                  size={15}
                  aria-hidden="true"
                  className="text-[var(--accent-text)]"
                />
                <h2
                  id="see-also-encyclopedia-title"
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]"
                >
                  Ver também nesta enciclopédia
                </h2>
              </div>
              <span className="text-[11px] tabular-nums text-text-muted">
                {relatedLessons.length} conexões
              </span>
            </div>

            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {relatedLessons.map((lesson) => (
                <li key={lesson.href}>
                  <Link
                    href={lesson.href}
                    className="group flex items-start gap-2.5 rounded-lg border border-line/80 bg-surface-2/70 px-3 py-2.5 transition-[background-color,border-color,transform] duration-base hover:border-line-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus motion-safe:hover:-translate-y-0.5"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${AREA_DOT[lesson.areaId]}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-medium text-text-muted">
                        {lesson.subjectName}
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-semibold text-text transition-colors group-hover:text-[var(--accent-text)]">
                        {lesson.title}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={14}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-text-muted transition-transform duration-base group-hover:text-[var(--accent-text)] motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}

        {(previousTopic || nextTopic) && (
          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-line/70 pt-6 sm:grid-cols-2">
            {previousTopic ? (
              <Link
                href={previousTopic.href}
                aria-label={`Tópico anterior: ${previousTopic.title}`}
                className="group flex min-h-14 items-center gap-3 rounded-lg border border-line-strong bg-surface px-4 py-3 text-left transition-[background-color,border-color,transform] duration-base hover:-translate-y-0.5 hover:border-[var(--accent)]/45 hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.99]"
              >
                <ArrowLeft
                  size={17}
                  aria-hidden="true"
                  className="shrink-0 text-text-muted transition-transform duration-base group-hover:-translate-x-1 group-hover:text-[var(--accent-text)]"
                />
                <span className="min-w-0">
                  <span className="block text-xs text-text-muted">
                    Tópico anterior
                  </span>
                  <span className="block truncate text-sm font-semibold text-text">
                    {previousTopic.title}
                  </span>
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextTopic ? (
              <Link
                href={nextTopic.href}
                aria-label={`Próximo tópico: ${nextTopic.title}`}
                className="group flex min-h-14 items-center justify-end gap-3 rounded-lg border border-line-strong bg-surface-2 px-4 py-3 text-right transition-[background-color,border-color,transform,box-shadow] duration-base hover:-translate-y-0.5 hover:border-[var(--accent)]/55 hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.99]"
                style={{
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
                }}
              >
                <span className="min-w-0">
                  <span className="block text-xs text-[var(--accent-text)]">
                    Próximo tópico
                  </span>
                  <span className="block truncate text-sm font-semibold text-text">
                    {nextTopic.title}
                  </span>
                </span>
                <ArrowRight
                  size={17}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--accent-text)] transition-transform duration-base group-hover:translate-x-1"
                />
              </Link>
            ) : null}
          </div>
        )}
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="credits-title"
        className="m-auto max-h-[85vh] w-[min(92vw,42rem)] overflow-y-auto rounded-xl border border-line-ui bg-surface p-6 text-text shadow-lift backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="credits-title" className="font-display text-h2 text-text">
              Créditos e fontes
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              Fontes utilizadas na preparação deste material.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Fechar créditos"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line-ui text-text transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-6">
          <LessonText source={credits} />
        </div>
      </dialog>

      {/* Toast flutuante de conquista dopaminérgica */}
      <AnimatePresence>
        {rewardToastOpen ? (
          <motion.div
            role="status"
            aria-live="polite"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 28 }
            }
            className="fixed right-4 top-20 z-50 flex max-w-[22rem] items-center gap-3 rounded-2xl border border-naturezas/45 bg-surface/95 p-3.5 shadow-lift backdrop-blur-xl"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-naturezas/15 text-naturezas">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#a7f3d0]">
                Aula concluída! +1 domínio
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-text-soft">
                {totalCompleted} de {TOTAL_CATALOG_LESSONS} aulas dominadas.
              </p>
              {nextTopic ? (
                <Link
                  href={nextTopic.href}
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-text underline decoration-naturezas/60 underline-offset-4 hover:text-[#a7f3d0]"
                >
                  Ir para: {nextTopic.title} →
                </Link>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setRewardToastOpen(false)}
              aria-label="Fechar aviso de conclusão"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-text-muted hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Dock flutuante de leitura rápida durante rolagem longa */}
      <AnimatePresence>
        {showDock ? (
          <motion.div
            aria-label="Controles rápidos de leitura"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/90 px-2.5 py-1.5 shadow-lift backdrop-blur-xl"
          >
            {pages.length > 1 ? (
              <>
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => navigate(Math.max(0, page - 1))}
                  aria-label="Página anterior da aula"
                  className="grid h-8 w-8 place-items-center rounded-full text-text-soft transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-35 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                </button>
                <span className="px-1.5 text-xs font-semibold tabular-nums text-text-soft">
                  {page + 1}/{pages.length}
                </span>
                <button
                  type="button"
                  disabled={page >= pages.length - 1}
                  onClick={() => navigate(Math.min(pages.length - 1, page + 1))}
                  aria-label="Próxima página da aula"
                  className="grid h-8 w-8 place-items-center rounded-full text-text-soft transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-35 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-line" />
              </>
            ) : null}

            <button
              type="button"
              onClick={handleToggleComplete}
              aria-pressed={completed}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                completed
                  ? "bg-naturezas/15 text-[#a7f3d0]"
                  : "bg-surface-2 text-text-soft hover:bg-surface-3 hover:text-text"
              }`}
            >
              <CheckCircle2
                size={13}
                aria-hidden="true"
                className={completed ? "text-naturezas" : "text-text-muted"}
              />
              {completed ? "Concluída" : "Concluir"}
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
              aria-label="Voltar ao topo da aula"
              className="grid h-8 w-8 place-items-center rounded-full text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
