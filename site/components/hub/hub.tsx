"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import { ArrowUpRight, BookOpen, CheckCircle2 } from "lucide-react";

import { ALL_CATALOG_LESSONS } from "@/lib/catalog-index";
import { areas, normalizeTerm, type AreaId } from "@/lib/subjects";
import { useStudyProgress } from "@/lib/study-progress";
import { Badge } from "@/components/ui/badge";
import { AreaSection } from "./area-section";
import { EmptyState } from "./empty-state";
import { SearchBar, type AreaFilter } from "./search-bar";

const AREA_DOT_CLASS: Record<AreaId, string> = {
  humanas: "bg-humanas",
  exatas: "bg-exatas",
  naturezas: "bg-naturezas",
  outros: "bg-outros",
};

export function Hub() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState<AreaFilter>("todas");
  const inputRef = useRef<HTMLInputElement>(null);
  const { isCompleted } = useStudyProgress();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 180);
    return () => clearTimeout(timer);
  }, [query]);

  const term = normalizeTerm(debouncedQuery);
  const queryWords = useMemo(() => term.split(/\s+/).filter(Boolean), [term]);

  const results = useMemo(
    () =>
      areas.map((area) => ({
        area,
        subjects: area.subjects.filter((subject) => {
          if (filter !== "todas" && area.id !== filter) return false;
          if (queryWords.length === 0) return true;
          const hay = normalizeTerm(`${subject.name} ${subject.description} ${area.label}`);
          return queryWords.every((w) => hay.includes(w));
        }),
      })),
    [filter, queryWords],
  );

  const matchingLessons = useMemo(() => {
    if (queryWords.length === 0) return [];
    return ALL_CATALOG_LESSONS.filter((lesson) => {
      if (filter !== "todas" && lesson.areaId !== filter) return false;
      const hay = normalizeTerm(
        `${lesson.title} ${lesson.description} ${lesson.subjectName} ${lesson.areaLabel}`,
      );
      return queryWords.every((w) => hay.includes(w));
    }).slice(0, 12);
  }, [filter, queryWords]);

  const visible = results.filter((group) => group.subjects.length > 0);
  const subjectCount = visible.reduce((total, group) => total + group.subjects.length, 0);
  const isEmpty = subjectCount === 0 && matchingLessons.length === 0;

  const filterLabel =
    filter === "todas" ? null : areas.find((area) => area.id === filter)?.label ?? null;

  const base =
    queryWords.length > 0 && matchingLessons.length > 0
      ? `${subjectCount} ${subjectCount === 1 ? "matéria" : "matérias"} · ${matchingLessons.length}${matchingLessons.length === 12 ? "+" : ""} aulas`
      : subjectCount === 1
        ? "1 matéria"
        : `${subjectCount} matérias`;
  const status = filterLabel ? `${base} em ${filterLabel}` : base;

  function handleClear() {
    setQuery("");
    setFilter("todas");
    setDebouncedQuery("");
    inputRef.current?.focus();
  }

  return (
    <>
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        onClear={handleClear}
        inputRef={inputRef}
        status={status}
        emptyHint={
          isEmpty ? "Nada por aqui com esse termo. Tente outro nome ou limpe o filtro." : undefined
        }
      />
      <div id="materias" className="scroll-mt-24">
        {isEmpty ? (
          <EmptyState onClear={handleClear} />
        ) : (
          <>
            <AnimatePresence initial={false}>
              {visible.map(({ area, subjects }) => (
                <AreaSection key={area.id} area={area} subjects={subjects} />
              ))}
            </AnimatePresence>

            {matchingLessons.length > 0 ? (
              <section
                aria-labelledby="aulas-encontradas-titulo"
                className="container-page py-[var(--section-gap)]"
              >
                <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
                  <div className="flex items-start gap-3">
                    <BookOpen size={18} aria-hidden="true" className="mt-1.5 shrink-0 text-focus" />
                    <div>
                      <h2 id="aulas-encontradas-titulo" className="font-display text-h2 text-text">
                        Aulas encontradas diretamente
                      </h2>
                      <p className="mt-1 text-sm text-text-muted">
                        Tópicos específicos nas matérias que combinam com a sua busca.
                      </p>
                    </div>
                  </div>
                  <Badge>{matchingLessons.length}</Badge>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {matchingLessons.map((lesson) => {
                    const done = isCompleted(lesson.href);
                    return (
                      <Link
                        key={lesson.href}
                        href={lesson.href}
                        data-area={lesson.areaId}
                        className={`subject-card group flex flex-col justify-between gap-3 rounded-xl border bg-surface p-4 shadow-card focus-visible:outline-none focus-visible:shadow-focus ${
                          done ? "border-naturezas/40" : "border-line-strong"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-text)]">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full ${AREA_DOT_CLASS[lesson.areaId]}`}
                            />
                            {lesson.subjectName}
                            {lesson.year ? (
                              <span className="text-text-muted">· {lesson.year}º ano</span>
                            ) : null}
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-naturezas/15 px-2 py-0.5 text-[11px] font-semibold text-[#a7f3d0]">
                              <CheckCircle2 size={11} aria-hidden="true" className="text-naturezas" />
                              Concluído
                            </span>
                          ) : (
                            <ArrowUpRight
                              size={15}
                              aria-hidden="true"
                              className="subject-card-arrow text-text-muted"
                            />
                          )}
                        </div>

                        <div>
                          <h3 className="text-h3 text-text transition-colors group-hover:text-[var(--accent-text)]">
                            {lesson.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-sm text-text-soft">
                            {lesson.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
