"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flame, Trophy, X } from "lucide-react";

import { REWARD_TOAST_EVENT, type RewardToastPayload } from "@/lib/study-progress";

export function StudyRewardToast() {
  const reduceMotion = useReducedMotion();
  const [queue, setQueue] = useState<RewardToastPayload[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const onToast = (event: Event) => {
      const custom = event as CustomEvent<RewardToastPayload>;
      if (!custom.detail?.title) return;
      setQueue((prev) => [...prev, custom.detail].slice(-4));
    };
    window.addEventListener(REWARD_TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(REWARD_TOAST_EVENT, onToast);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const active = queue[0] ?? null;

  useEffect(() => {
    if (!active) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setQueue((prev) => prev.slice(1));
    }, 4400);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [active]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col gap-2"
    >
      <AnimatePresence>
        {active ? (
          <motion.div
            key={active.id}
            role="status"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 28 }
            }
            className="pointer-events-auto flex w-[min(22rem,calc(100vw-2rem))] items-center gap-3 rounded-2xl border border-outros/45 bg-surface/95 p-3.5 shadow-lift backdrop-blur-xl"
          >
            <span
              aria-hidden="true"
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
                active.kind === "daily-goal"
                  ? "border-naturezas/45 bg-naturezas/15 text-[#A7F3D0]"
                  : "border-outros/45 bg-outros/15 text-[#FDE68A]"
              }`}
            >
              {active.kind === "daily-goal" ? <Flame size={17} /> : <Trophy size={17} />}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-xs font-semibold text-text">
                  {active.title}
                </p>
                {active.xpBadge ? (
                  <span className="shrink-0 rounded-full border border-outros/40 bg-outros/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#FDE68A]">
                    {active.xpBadge}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-snug text-text-soft">
                {active.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setQueue((prev) => prev.slice(1))}
              aria-label="Fechar notificação de conquista"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
