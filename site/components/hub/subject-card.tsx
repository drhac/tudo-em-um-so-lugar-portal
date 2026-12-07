"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

import { getSubjectCatalogMeta } from "@/lib/catalog-index";
import { useStudyProgress } from "@/lib/study-progress";
import type { AreaId, Subject } from "@/lib/subjects";
import { SubjectIcon } from "./subject-icon";

type SubjectCardProps = {
  areaId: AreaId;
  subject: Subject;
  index?: number;
};

export function SubjectCard({ areaId, subject, index = 0 }: SubjectCardProps) {
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const lastPoint = useRef({ x: -1, y: -1 });

  const { isCompleted } = useStudyProgress();
  const meta = useMemo(() => getSubjectCatalogMeta(subject.slug), [subject.slug]);

  const completedInSubject = useMemo(() => {
    if (!meta || meta.kind === "tools") return 0;
    return meta.lessonHrefs.filter((href) => isCompleted(href)).length;
  }, [meta, isCompleted]);

  const totalLessons = meta?.lessonHrefs.length ?? 0;
  const pct = totalLessons > 0 ? Math.round((completedInSubject / totalLessons) * 100) : 0;
  const allDone = totalLessons > 0 && completedInSubject === totalLessons;

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function sync() {
      setTiltEnabled(finePointer.matches && !reduceMotion.matches);
    }

    sync();
    finePointer.addEventListener("change", sync);
    reduceMotion.addEventListener("change", sync);

    return () => {
      finePointer.removeEventListener("change", sync);
      reduceMotion.removeEventListener("change", sync);
    };
  }, []);

  function handlePointerMove(event: React.PointerEvent<HTMLAnchorElement>) {
    if (!tiltEnabled) return;
    const element = tiltRef.current;
    if (!element) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    if (lastPoint.current.x === x && lastPoint.current.y === y) return;
    lastPoint.current = { x, y };

    element.classList.remove("subject-card-tilt-settle");
    event.currentTarget.style.setProperty("--mx", `${x * 100}%`);
    event.currentTarget.style.setProperty("--my", `${y * 100}%`);
    element.style.setProperty("--ry", `${(x - 0.5) * 11}deg`);
    element.style.setProperty("--rx", `${(0.5 - y) * 11}deg`);
  }

  function resetTilt() {
    const element = tiltRef.current;
    if (!element) return;
    lastPoint.current = { x: -1, y: -1 };
    element.classList.add("subject-card-tilt-settle");
    element.parentElement?.style.setProperty("--mx", "50%");
    element.parentElement?.style.setProperty("--my", "50%");
    element.style.setProperty("--rx", "0deg");
    element.style.setProperty("--ry", "0deg");
  }

  const badgeLabel =
    meta?.kind === "tools"
      ? `${meta.toolCount ?? 8} calculadoras`
      : completedInSubject > 0
        ? `${completedInSubject}/${totalLessons} concluídas`
        : `${totalLessons} aulas`;

  return (
    <Link
      href={subject.href ?? `/${areaId}/?materia=${subject.slug}`}
      aria-label={`Abrir matéria de ${subject.name}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className={`subject-card group reveal relative block h-full min-h-[9.5rem] w-full overflow-hidden rounded-xl border bg-surface text-left shadow-card focus-visible:outline-none focus-visible:shadow-focus ${
        allDone ? "border-naturezas/45" : "border-line-strong"
      }`}
      style={{ animationDelay: `${Math.min(index, 5) * 30}ms` }}
    >
      <div
        ref={tiltRef}
        className="subject-card-tilt relative z-10 flex h-full flex-col justify-between gap-3.5 p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            aria-hidden="true"
            className="subject-card-icon grid h-11 w-11 shrink-0 place-items-center rounded-md text-[var(--accent-text)]"
            style={{
              backgroundColor: "color-mix(in srgb, var(--accent) 14%, transparent)",
              boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 28%, transparent)",
            }}
          >
            <SubjectIcon name={subject.icon} size={21} />
          </span>

          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium tabular-nums ${
                completedInSubject > 0
                  ? "text-[var(--accent-text)]"
                  : "border border-line bg-surface-2/85 text-text-muted"
              }`}
              style={
                completedInSubject > 0
                  ? {
                      backgroundColor: "color-mix(in srgb, var(--accent) 15%, transparent)",
                      boxShadow:
                        "inset 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent)",
                    }
                  : undefined
              }
            >
              {completedInSubject > 0 ? (
                <CheckCircle2 size={11} aria-hidden="true" className="shrink-0" />
              ) : null}
              {badgeLabel}
            </span>

            <span
              aria-hidden="true"
              className="grid h-7 w-7 place-items-center rounded-full border border-line bg-surface-2/80 text-text-muted transition-colors duration-base group-hover:border-[var(--accent)] group-hover:text-[var(--accent-text)]"
            >
              <ArrowUpRight size={14} strokeWidth={2} className="subject-card-arrow" />
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="block text-h3 text-text transition-colors duration-base group-hover:text-[var(--accent-text)]">
            {subject.name}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-text-soft [text-wrap:pretty]">
            {subject.description}
          </p>
        </div>

        {/* Barra viva de domínio da matéria na base do card */}
        <div
          aria-hidden="true"
          className="h-1 w-full overflow-hidden rounded-full bg-surface-3/90"
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out group-hover:opacity-100"
            style={{
              width:
                meta?.kind === "tools"
                  ? "100%"
                  : completedInSubject > 0
                    ? `${Math.max(8, pct)}%`
                    : "18%",
              opacity: meta?.kind === "tools" ? 0.35 : completedInSubject > 0 ? 1 : 0.25,
              backgroundColor: "var(--accent)",
              boxShadow: completedInSubject > 0 ? "0 0 8px var(--accent-glow)" : "none",
            }}
          />
        </div>
      </div>

      <span
        aria-hidden="true"
        className="subject-card-glow pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), var(--accent-glow), transparent 70%)",
        }}
      />
    </Link>
  );
}
