"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

import { yearLabels, type HistoryYear } from "@/lib/historia";
import { useStudyProgress } from "@/lib/study-progress";
import { TopicIcon } from "./topic-icon";

type TopicCardProps = {
  href: string;
  name: string;
  description: string;
  icon: string;
  /** Quando ausente, o card não exibe o rótulo de ano. */
  year?: HistoryYear;
  index?: number;
};

export function TopicCard({ href, name, description, icon, year, index = 0 }: TopicCardProps) {
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const lastPoint = useRef({ x: -1, y: -1 });
  const { isCompleted } = useStudyProgress();
  const done = isCompleted(href);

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

  return (
    <Link
      href={href}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className={`subject-card group reveal relative block h-full min-h-[6.25rem] w-full overflow-hidden rounded-lg border bg-surface text-left shadow-card focus-visible:outline-none focus-visible:shadow-focus ${
        done ? "border-naturezas/40" : "border-line-strong"
      }`}
      style={{ animationDelay: `${Math.min(index, 5) * 30}ms` }}
    >
      <div ref={tiltRef} className="subject-card-tilt relative z-10 flex h-full items-start gap-3.5 p-4">
        <span
          aria-hidden="true"
          className="subject-card-icon grid h-10 w-10 shrink-0 place-items-center rounded-sm text-[var(--accent-text)]"
          style={{
            backgroundColor: "color-mix(in srgb, var(--accent) 13%, transparent)",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 24%, transparent)",
          }}
        >
          <TopicIcon name={icon} size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="sr-only">Abrir tópico: </span>
          <span className="flex flex-wrap items-center gap-1.5">
            {year ? (
              <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-text-muted">
                {yearLabels[year]}
              </span>
            ) : null}
            {done ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-naturezas/15 px-2 py-0.5 text-[10px] font-semibold text-[#a7f3d0]">
                <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                Concluído
              </span>
            ) : null}
          </span>
          <h3 className={`block text-h3 text-text transition-colors duration-base group-hover:text-[var(--accent-text)] ${year || done ? "mt-0.5" : ""}`}>
            {name}
          </h3>
          <span className="mt-1 block text-sm leading-relaxed text-text-soft">{description}</span>
        </span>
        <ArrowUpRight
          aria-hidden="true"
          focusable="false"
          size={16}
          strokeWidth={1.75}
          className="subject-card-arrow mt-1 shrink-0 text-text-muted"
        />
      </div>
      <span
        aria-hidden="true"
        className="subject-card-glow pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), var(--accent-glow), transparent 72%)",
        }}
      />
    </Link>
  );
}
