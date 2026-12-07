"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { useStudyProgress } from "@/lib/study-progress";
import type { TopicGroup, TopicYear } from "@/lib/topics/types";
import { TopicCard } from "./topic-card";

type Filter = 0 | TopicYear;

const yearFilters: { value: Filter; label: string }[] = [
  { value: 0, label: "Todos" },
  { value: 1, label: "1º ano" },
  { value: 2, label: "2º ano" },
  { value: 3, label: "3º ano" },
];

type TopicBrowserProps = {
  groups: TopicGroup[];
  /** Prefixo da rota, ex.: `/humanas/filosofia`. */
  basePath: string;
};

export function TopicBrowser({ groups, basePath }: TopicBrowserProps) {
  const reduceMotion = useReducedMotion();
  const hasYears = groups.some((group) => group.topics.some((topic) => topic.year));
  const [year, setYear] = useState<Filter>(0);
  const { isCompleted } = useStudyProgress();

  const allSubjectTopics = useMemo(
    () => groups.flatMap((group) => group.topics),
    [groups],
  );

  const completedCount = useMemo(
    () =>
      allSubjectTopics.filter((topic) =>
        isCompleted(`${basePath}/${topic.slug}/`),
      ).length,
    [allSubjectTopics, basePath, isCompleted],
  );

  const masteryPct =
    allSubjectTopics.length > 0
      ? Math.round((completedCount / allSubjectTopics.length) * 100)
      : 0;

  const visibleGroups = useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          topics:
            year === 0
              ? group.topics
              : group.topics.filter((topic) => topic.year === year),
        }))
        .filter((group) => group.topics.length > 0),
    [groups, year],
  );

  const count = visibleGroups.reduce(
    (total, group) => total + group.topics.length,
    0,
  );
  const status =
    year === 0 ? `${count} tópicos` : `${count} tópicos do ${year}º ano`;

  return (
    <>
      <div className="sticky top-16 z-30 border-y border-line/60 bg-bg/85 backdrop-blur-xl">
        <div className="container-page flex flex-wrap items-center gap-2 py-2.5">
          {hasYears ? (
            <>
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">
                Ano
              </span>
              {yearFilters.map((filter) => {
                const active = year === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setYear(filter.value)}
                    className={`relative isolate inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors duration-base focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
                      active
                        ? "border-transparent text-[var(--accent-text)]"
                        : "border-line bg-surface text-text-soft hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId={`subject-year-pill-${basePath}`}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 400, damping: 30 }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 rounded-full"
                        style={{
                          backgroundColor:
                            "color-mix(in srgb, var(--accent) 18%, var(--surface-2))",
                          boxShadow:
                            "inset 0 0 0 1px color-mix(in srgb, var(--accent) 52%, transparent), 0 6px 16px -8px var(--accent-glow)",
                        }}
                      />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "var(--accent-soft)" }}
                    />
                    {filter.label}
                  </button>
                );
              })}
            </>
          ) : null}

          <div className="ml-auto flex items-center gap-3">
            {completedCount > 0 ? (
              <div
                className="flex items-center gap-2 rounded-full border border-line bg-surface px-2.5 py-1 text-xs tabular-nums text-text-soft"
                title={`${completedCount} de ${allSubjectTopics.length} tópicos concluídos nesta matéria`}
              >
                <CheckCircle2
                  size={13}
                  aria-hidden="true"
                  className="text-naturezas"
                />
                <span>
                  {completedCount}/{allSubjectTopics.length}
                </span>
                <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-surface-3 sm:inline-block">
                  <span
                    className="block h-full rounded-full transition-[width] duration-slow ease-out-expo"
                    style={{
                      width: `${masteryPct}%`,
                      backgroundColor: "var(--accent)",
                    }}
                  />
                </span>
              </div>
            ) : null}
            <p
              role="status"
              aria-live="polite"
              className="text-xs tabular-nums text-text-muted"
            >
              {status}
            </p>
          </div>
        </div>
      </div>

      <div>
        {visibleGroups.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`grupo-${group.id}-titulo`}
            className="scroll-mt-28 [&:last-child>div]:pb-0"
          >
            <div className="container-page py-[var(--section-gap)]">
              <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                    style={{ boxShadow: "0 0 12px var(--accent-glow)" }}
                  />
                  <div>
                    <h2
                      id={`grupo-${group.id}-titulo`}
                      className="font-display text-h2 text-text"
                    >
                      {group.label}
                    </h2>
                    <p className="mt-1 text-sm text-text-muted">
                      {group.tagline}
                    </p>
                  </div>
                </div>
                <Badge>{group.topics.length}</Badge>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {group.topics.map((topic, index) => (
                  <TopicCard
                    key={topic.slug}
                    href={`${basePath}/${topic.slug}/`}
                    name={topic.name}
                    description={topic.description}
                    icon={topic.icon}
                    year={topic.year}
                    index={index}
                  />
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
