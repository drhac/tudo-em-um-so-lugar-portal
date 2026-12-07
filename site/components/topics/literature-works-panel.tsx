"use client";

import { useMemo, useState } from "react";
import { BookMarked, ChevronDown, ChevronUp } from "lucide-react";

import {
  EXAM_FILTERS,
  getWorksByTopic,
  type LiteratureExam,
  type LiteratureWork,
} from "@/lib/topics/literature-works";

type FilterValue = "TODAS" | LiteratureExam;

export function LiteratureWorksPanel({ topicSlug }: { topicSlug: string }) {
  const works = useMemo(() => getWorksByTopic(topicSlug), [topicSlug]);
  const [selected, setSelected] = useState<FilterValue>("TODAS");
  const [expandedAuthors, setExpandedAuthors] = useState<Record<string, boolean>>({});

  const counts = useMemo(() => {
    const map: Record<FilterValue, number> = {
      TODAS: works.length,
      UEM: 0,
      UEL: 0,
      UFPR: 0,
      UNIOESTE: 0,
    };
    for (const work of works) {
      for (const exam of work.exams) map[exam] += 1;
    }
    return map;
  }, [works]);

  const filtered = useMemo(
    () => (selected === "TODAS" ? works : works.filter((w) => w.exams.includes(selected))),
    [works, selected],
  );

  const grouped = useMemo(() => {
    const groups: { author: string; items: LiteratureWork[] }[] = [];
    const byAuthor = new Map<string, LiteratureWork[]>();
    for (const item of filtered) {
      let list = byAuthor.get(item.author);
      if (!list) {
        list = [];
        byAuthor.set(item.author, list);
        groups.push({ author: item.author, items: list });
      }
      list.push(item);
    }
    return groups;
  }, [filtered]);

  if (works.length === 0) return null;

  const isAuthorExpanded = (author: string) => Boolean(expandedAuthors[author]);

  const toggleAuthor = (author: string) => {
    setExpandedAuthors((prev) => ({ ...prev, [author]: !prev[author] }));
  };

  const allExpanded =
    grouped.length > 0 && grouped.every(({ author }) => Boolean(expandedAuthors[author]));

  const toggleAllAuthors = () => {
    const next = !allExpanded;
    setExpandedAuthors((prev) => {
      const updated = { ...prev };
      for (const { author } of grouped) {
        updated[author] = next;
      }
      return updated;
    });
  };

  return (
    <section
      aria-labelledby="obras-vestibulares-titulo"
      className="mt-8 max-w-[46rem] rounded-xl border border-line bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-sm text-[var(--accent-text)]"
            style={{
              backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)",
              boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent)",
            }}
          >
            <BookMarked size={17} strokeWidth={1.75} />
          </span>
          <div>
            <h2 id="obras-vestibulares-titulo" className="scroll-mt-24 font-display text-h3 text-text">
              Obras obrigatórias deste período
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              Filtre por vestibular (UEM, UEL, UFPR e UNIOESTE — editais consultados em 2026; confirme sempre o edital vigente).
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            role="status"
            aria-live="polite"
            className="inline-flex h-7 items-center rounded-full border border-line bg-surface-2 px-2.5 text-xs tabular-nums text-text-soft"
          >
            {filtered.length} {filtered.length === 1 ? "obra" : "obras"}
          </span>
          {grouped.length > 0 && (
            <button
              type="button"
              onClick={toggleAllAuthors}
              aria-expanded={allExpanded}
              className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-line-ui px-2.5 text-xs font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {allExpanded ? (
                <>
                  Recolher todas <ChevronUp size={14} aria-hidden="true" />
                </>
              ) : (
                <>
                  Expandir todas <ChevronDown size={14} aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Filtrar obras por vestibular"
        className="mt-4 flex flex-wrap items-center gap-2 border-y border-line/70 py-3"
      >
        {(["TODAS", ...EXAM_FILTERS] as const).map((exam) => {
          const label = exam === "TODAS" ? "Todas" : exam;
          const count = counts[exam];
          const active = selected === exam;
          return (
            <button
              key={exam}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(exam)}
              className="chip inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
            >
              <span aria-hidden="true" className="chip-dot h-1.5 w-1.5 rounded-full" />
              <span>{label}</span>
              <span className="tabular-nums text-text-muted">({count})</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-4 rounded-lg border border-line bg-surface-2 px-4 py-3 text-sm text-text-muted">
          Nenhuma obra obrigatória deste período foi registrada para {selected} nos editais consultados em 2026.
        </p>
      ) : (
        <div className="mt-5 space-y-3.5">
          {grouped.map(({ author, items }) => {
            const expanded = isAuthorExpanded(author);
            const visibleItems = expanded ? items : [];
            const schoolsLabel = Array.from(new Set(items.map((w) => w.school))).join(" / ");
            const isSingle = items.length === 1;

            return (
              <div key={author} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-2 px-3.5 py-2.5 transition-colors hover:border-line-strong">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-text">
                      {author}{" "}
                      <span className="font-normal text-text-muted">
                        {isSingle
                          ? `(${items[0].title} · ${schoolsLabel})`
                          : `(${items.length} obras · ${schoolsLabel})`}
                      </span>
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleAuthor(author)}
                    aria-expanded={expanded}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm border border-line-ui bg-surface px-2.5 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    {expanded ? (
                      <>
                        {isSingle ? "Recolher" : "Recolher lista"}{" "}
                        <ChevronUp size={14} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        {isSingle ? "Ver obra" : `Ver todas (${items.length})`}{" "}
                        <ChevronDown size={14} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>

                {visibleItems.map((work) => (
                  <article
                    key={work.id}
                    className="lesson-page-enter rounded-r-xl border-l-[3px] px-4 py-3.5 md:px-5"
                    style={{
                      borderColor: "var(--accent)",
                      background:
                        "linear-gradient(90deg, color-mix(in srgb, var(--accent) 20%, transparent) 0%, color-mix(in srgb, var(--accent) 8%, transparent) 22%, transparent 48%)",
                      boxShadow: "inset 4px 0 14px -8px var(--accent-glow)",
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-semibold leading-snug text-text">
                        {work.title} — {work.author}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-line-strong bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-soft">
                          {work.school}
                        </span>
                        <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] text-text-muted">
                          {work.genre}
                        </span>
                        {work.exams.map((exam) => (
                          <span
                            key={exam}
                            className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                            style={{
                              backgroundColor: "color-mix(in srgb, var(--accent) 14%, transparent)",
                              color: "var(--accent-text)",
                              boxShadow:
                                "inset 0 0 0 1px color-mix(in srgb, var(--accent) 28%, transparent)",
                            }}
                          >
                            {exam}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="mt-1 text-xs text-text-muted">{work.editalNote}</p>

                    <p className="mt-2.5 text-sm leading-relaxed text-text-soft">
                      {work.summary}
                    </p>

                    {work.charactersOrFocus && (
                      <p className="mt-2 text-sm leading-relaxed text-text-soft">
                        <strong className="font-semibold text-text">Personagens / foco:</strong>{" "}
                        {work.charactersOrFocus}
                      </p>
                    )}

                    {work.reading && (
                      <p className="mt-2 text-sm leading-relaxed text-text-soft">
                        <strong className="font-semibold text-text">Leitura crítica:</strong>{" "}
                        {work.reading}
                      </p>
                    )}

                    {work.form && (
                      <p className="mt-2 text-sm leading-relaxed text-text-soft">
                        <strong className="font-semibold text-text">Forma e estilo:</strong>{" "}
                        {work.form}
                      </p>
                    )}

                    <p className="mt-2 text-sm leading-relaxed text-text-soft">
                      <strong className="font-semibold text-text">Na prova:</strong>{" "}
                      {work.examTips}
                    </p>

                    {work.pending && (
                      <p className="mt-2 text-xs text-[var(--accent-text)]">
                        Nota editorial: texto integral pendente de confirmação em edição física; sem análise interpretativa inventada.
                      </p>
                    )}
                  </article>
                ))}

                {!isSingle && expanded && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleAuthor(author)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-line-ui px-2.5 text-xs font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                    >
                      Recolher {author} <ChevronUp size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
