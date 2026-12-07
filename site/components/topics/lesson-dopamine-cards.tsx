"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  Sparkles,
  Zap,
} from "lucide-react";

import { getDeckForLesson } from "@/lib/flashcards-sm2";
import { recordCheckpointCompleted, useStudyProgress } from "@/lib/study-progress";
import { triggerSparkBurst } from "./spark-burst";

export type LessonOutlinePill = {
  id: string;
  title: string;
  page: number;
};

function stripInlineMarkdown(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/_{1,2}\{([^}]+)\}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateClean(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastDot = cut.lastIndexOf(". ");
  if (lastDot > maxLen * 0.55) return cut.slice(0, lastDot + 1).trim();
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function extractCoreIntuition(pages: readonly string[]): string {
  for (const page of pages) {
    const blocks = page
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);
    for (const block of blocks) {
      if (
        block.startsWith("#") ||
        block.startsWith("|") ||
        block.startsWith("```") ||
        block.startsWith("- ") ||
        block.startsWith("* ") ||
        block.startsWith("> ") ||
        /^Fórmula\s*:/i.test(block)
      ) {
        continue;
      }
      const clean = stripInlineMarkdown(block);
      if (clean.length >= 65) {
        const firstSentenceMatch = clean.match(/^[^.!?]{45,230}[.!?]/);
        if (firstSentenceMatch) return firstSentenceMatch[0].trim();
        return truncateClean(clean, 210);
      }
    }
  }
  return "";
}

type IntuitionPrompt = {
  id: string;
  tag: string;
  question: string;
  answer: string;
};

const SKIP_PROMPT_HEADING_RE =
  /^(verifique se entendeu|exerc[íi]cios|quest[õo]es|pratique|gabarito|respostas|cr[ée]ditos|fontes|refer[êe]ncias|obras relacionadas)/i;

const SKIP_BOLD_TERM_RE =
  /^(sim|n[ãa]o|verdadeiro|falso|certo|errado|correto|incorreto|exemplo|exemplos|nota|aten[çc][ãa]o|dica|dicas|resumo|fonte|obs|observa[çc][ãa]o|f[óo]rmula|passo|etapa|conclus[ãa]o|resposta|gabarito|pegadinha|cuidado|importante|lembre-se|alternativa|[a-e])\b/i;

function extractPageBoldPrompt(
  lessonKey: string,
  pageText: string,
  pageIndex: number,
): IntuitionPrompt | null {
  const lines = pageText.split(/\r?\n/);
  let currentHeading = "";
  let inSkipSection = false;
  const candidates: Array<{ term: string; explanation: string; heading: string }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^#{2,3}\s+/.test(line)) {
      currentHeading = stripInlineMarkdown(line.replace(/^#{2,3}\s+/, ""));
      inSkipSection = SKIP_PROMPT_HEADING_RE.test(currentHeading);
      continue;
    }
    if (
      inSkipSection ||
      line.startsWith("|") ||
      line.startsWith("```") ||
      /^\d+\.\s/.test(line) ||
      /^Fórmula\s*:/i.test(line)
    ) {
      continue;
    }

    // Padrão 1: "- **Termo**: explicação..." ou "**Termo**: explicação..."
    const colonMatch = line.match(/^(?:[-*•]\s+)?\*\*([^*]{4,75})\*\*\s*[:—–-]\s+(.{28,})$/);
    if (colonMatch) {
      const term = stripInlineMarkdown(colonMatch[1]).replace(/[:?!.;,]+$/, "").trim();
      const explanation = truncateClean(stripInlineMarkdown(colonMatch[2]), 260);
      if (
        term.length >= 5 &&
        !term.includes("?") &&
        !SKIP_BOLD_TERM_RE.test(term) &&
        explanation.length >= 30
      ) {
        candidates.push({ term, explanation, heading: currentHeading });
        continue;
      }
    }

    // Padrão 2: Frase definindo um **termo** ("A **osmose** é o processo...")
    const sentenceBold = line.match(/\*\*([^*]{5,60})\*\*/);
    if (
      sentenceBold &&
      line.length >= 75 &&
      line.length <= 420 &&
      !line.startsWith("-") &&
      !line.includes("?")
    ) {
      const term = stripInlineMarkdown(sentenceBold[1]).replace(/[:?!.;,]+$/, "").trim();
      const cleanLine = truncateClean(stripInlineMarkdown(line), 260);
      if (
        term.length >= 5 &&
        !SKIP_BOLD_TERM_RE.test(term) &&
        cleanLine.length >= 55
      ) {
        candidates.push({ term, explanation: cleanLine, heading: currentHeading });
      }
    }
  }

  if (candidates.length === 0) return null;
  const picked = candidates[Math.min(candidates.length - 1, pageIndex % candidates.length)];

  return {
    id: `${lessonKey}::p${pageIndex}::bold`,
    tag: picked.heading ? truncateClean(picked.heading, 34) : "Conceito-chave",
    question: `Antes de avançar: o que define ou qual é o papel de "${picked.term}"?`,
    answer: picked.explanation,
  };
}

export function LessonQuickSummaryCard({
  pages,
  outlinePills,
  readPagesCount,
  readingMinutes,
  onJumpToSection,
}: {
  pages: readonly string[];
  outlinePills: readonly LessonOutlinePill[];
  readPagesCount: number;
  readingMinutes: number;
  onJumpToSection: (item: LessonOutlinePill) => void;
}) {
  const [open, setOpen] = useState(true);
  const coreIntuition = useMemo(() => extractCoreIntuition(pages), [pages]);

  // Seleciona até 4 pilares bem distribuídos ao longo da aula
  const pillars = useMemo(() => {
    const clean = outlinePills.filter(
      (item) =>
        !/^(créditos|fontes|referências|verifique se entendeu|exercícios|questões|pratique|glossário)/i.test(
          item.title,
        ),
    );
    if (clean.length <= 4) return clean;
    const step = (clean.length - 1) / 3;
    const picked: LessonOutlinePill[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 4; i++) {
      const item = clean[Math.round(i * step)];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        picked.push(item);
      }
    }
    return picked;
  }, [outlinePills]);

  if (!coreIntuition && pillars.length === 0) return null;

  return (
    <aside
      aria-label="Visão geral da aula em 20 segundos"
      className="mb-6 overflow-hidden rounded-xl border border-line-strong bg-gradient-to-br from-surface via-surface to-surface-2/90 shadow-hair"
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
        style={{
          borderBottom: open ? "1px solid var(--line)" : "none",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className="grid h-6 w-6 place-items-center rounded-md border border-[var(--accent)]/35 bg-[var(--accent)]/12 text-[var(--accent-text)]"
          >
            <Zap size={13} />
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
            Em 20 segundos
          </span>
          <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] tabular-nums text-text-muted">
            {readPagesCount}/{pages.length} {pages.length === 1 ? "página explorada" : "páginas exploradas"} · ~{readingMinutes} min
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 text-[11px] font-medium text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          {open ? (
            <>
              Minimizar <ChevronUp size={13} aria-hidden="true" />
            </>
          ) : (
            <>
              Abrir resumo <ChevronDown size={13} aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {open ? (
        <div className="space-y-3.5 px-4 py-3.5">
          {coreIntuition ? (
            <p className="text-sm leading-relaxed text-text-soft">
              <span className="mr-1.5 font-semibold text-text">Ideia central:</span>
              {coreIntuition}
            </p>
          ) : null}

          {pillars.length > 0 ? (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
                Mapa rápido desta aula (clique para ir direto)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {pillars.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onJumpToSection(item)}
                    className="group inline-flex max-w-full items-center gap-1.5 rounded-lg border border-line bg-surface-2/85 px-2.5 py-1.5 text-left text-xs text-text-soft transition-[background-color,border-color,color] duration-base hover:border-[var(--accent)]/45 hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    <span className="font-mono text-[10px] font-semibold text-[var(--accent-text)]">
                      {idx + 1}.
                    </span>
                    <span className="max-w-[30ch] truncate">{item.title}</span>
                    {pages.length > 1 ? (
                      <span className="shrink-0 font-mono text-[10px] text-text-muted">
                        P.{item.page + 1}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </aside>
  );
}

export function PageIntuitionCheckpoint({
  lessonKey,
  subjectName,
  topicTitle,
  href,
  pages,
  pageIndex,
  onGoNextPage,
}: {
  lessonKey: string;
  subjectName: string;
  topicTitle: string;
  href: string;
  pages: readonly string[];
  pageIndex: number;
  onGoNextPage?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const { xpState } = useStudyProgress();

  const prompt = useMemo<IntuitionPrompt | null>(() => {
    const pageSource = pages[pageIndex] ?? "";
    const fromPage = extractPageBoldPrompt(lessonKey, pageSource, pageIndex);
    if (fromPage) return fromPage;

    const deck = getDeckForLesson(lessonKey, subjectName, topicTitle, href, pages);
    if (deck.length === 0) return null;
    const card = deck[pageIndex % deck.length];
    if (!card) return null;
    return {
      id: `${lessonKey}::p${pageIndex}::card-${card.id}`,
      tag: card.tag || "Intuição",
      question: card.front,
      answer: card.back,
    };
  }, [lessonKey, subjectName, topicTitle, href, pages, pageIndex]);

  const alreadyCompleted = Boolean(prompt && xpState.checkpointsDone.includes(prompt.id));
  const [revealed, setRevealed] = useState(false);
  const [justEarnedXp, setJustEarnedXp] = useState(false);

  // Reseta estado visual ao mudar de página
  useEffect(() => {
    setRevealed(false);
    setJustEarnedXp(false);
  }, [pageIndex, lessonKey]);

  if (!prompt) return null;

  function handleReveal(event: MouseEvent<HTMLButtonElement>) {
    if (!prompt) return;
    if (!revealed) {
      setRevealed(true);
      const res = recordCheckpointCompleted(prompt.id);
      if (!res.alreadyDone && res.xpGained > 0) {
        setJustEarnedXp(true);
        triggerSparkBurst(event.clientX, event.clientY);
      }
    } else {
      setRevealed(false);
    }
  }

  const isLastPage = pageIndex >= pages.length - 1;

  return (
    <aside
      aria-label="Checkpoint rápido de intuição em 5 segundos"
      className={`mt-8 overflow-hidden rounded-xl border transition-colors duration-base ${
        alreadyCompleted || justEarnedXp
          ? "border-naturezas/40 bg-gradient-to-br from-surface via-surface to-naturezas/[0.06]"
          : "border-[var(--accent)]/30 bg-gradient-to-br from-surface via-surface to-surface-2/90"
      } p-4 shadow-hair md:p-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className={`grid h-7 w-7 place-items-center rounded-lg border ${
              alreadyCompleted || justEarnedXp
                ? "border-naturezas/40 bg-naturezas/15 text-[#A7F3D0]"
                : "border-[var(--accent)]/35 bg-[var(--accent)]/12 text-[var(--accent-text)]"
            }`}
          >
            {alreadyCompleted || justEarnedXp ? <CheckCircle2 size={14} /> : <Brain size={14} />}
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-text">
            Teste sua intuição em 5s
          </span>
          <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] text-text-muted">
            {prompt.tag}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
            alreadyCompleted || justEarnedXp
              ? "border-naturezas/40 bg-naturezas/15 text-[#A7F3D0]"
              : "border-outros/40 bg-outros/12 text-[#FDE68A]"
          }`}
        >
          <Sparkles size={11} aria-hidden="true" />
          {alreadyCompleted || justEarnedXp ? "✓ +10 XP" : "+10 XP"}
        </span>
      </div>

      <p className="mt-3 text-sm font-medium leading-relaxed text-text">
        {prompt.question}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleReveal}
          aria-expanded={revealed}
          className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-base focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] ${
            revealed
              ? "border-line-strong bg-surface-2 text-text-soft hover:text-text"
              : "border-[var(--accent)]/50 bg-[var(--accent)]/15 text-text hover:bg-[var(--accent)]/25"
          }`}
        >
          {revealed ? (
            <>
              <ChevronUp size={14} aria-hidden="true" />
              Ocultar resposta
            </>
          ) : (
            <>
              <Eye size={14} aria-hidden="true" />
              {alreadyCompleted ? "Rever intuição" : "Tentei lembrar → Revelar intuição"}
            </>
          )}
        </button>

        {!revealed ? (
          <span className="text-[11px] text-text-muted">
            Sem pressão de nota — basta pensar 3 segundos antes de revelar.
          </span>
        ) : null}
      </div>

      <AnimatePresence initial={false}>
        {revealed ? (
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3.5 rounded-lg border border-naturezas/30 bg-surface-2/90 p-3.5">
              <div className="flex items-start gap-2.5">
                <Lightbulb
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#FDE68A]"
                />
                <p className="text-sm leading-relaxed text-text-soft">
                  {prompt.answer}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A7F3D0]">
                  <CheckCircle2 size={12} aria-hidden="true" />
                  {justEarnedXp
                    ? "Intuição reforçada! +10 XP adicionados à sua meta diária."
                    : "Ótimo — revisão passiva concluída para esta página."}
                </span>

                {!isLastPage && onGoNextPage ? (
                  <button
                    type="button"
                    onClick={onGoNextPage}
                    className="inline-flex items-center gap-1 rounded-md border border-line-strong bg-surface px-2.5 py-1 text-xs font-semibold text-text transition-colors hover:border-[var(--accent)]/50 hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    Ir para página {pageIndex + 2}
                    <ArrowRight size={12} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </aside>
  );
}
