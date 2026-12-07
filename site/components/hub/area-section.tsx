"use client";

import { motion, useReducedMotion } from "motion/react";

import type { Area, Subject } from "@/lib/subjects";
import { Badge } from "@/components/ui/badge";
import { SubjectCard } from "./subject-card";

type AreaSectionProps = {
  area: Area;
  subjects: Subject[];
};

export function AreaSection({ area, subjects }: AreaSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      id={area.id}
      data-area={area.id}
      aria-labelledby={`area-${area.id}-titulo`}
      className="scroll-mt-24 [&:last-child>div]:pb-0"
      initial={false}
      exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      layout={reduceMotion ? false : true}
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
              <h2 id={`area-${area.id}-titulo`} className="font-display text-h2 text-text">
                {area.label}
              </h2>
              <p className="mt-1 text-sm text-text-muted">{area.tagline}</p>
            </div>
          </div>
          <Badge>{subjects.length}</Badge>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {subjects.map((subject, index) => (
            <SubjectCard
              key={subject.slug}
              areaId={area.id}
              subject={subject}
              index={index}
            />
          ))}
        </div>
      </div>
    </motion.section>
  );
}
