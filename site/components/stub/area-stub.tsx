"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SubjectCard } from "@/components/hub/subject-card";
import { Badge } from "@/components/ui/badge";
import type { Area } from "@/lib/subjects";

type AreaStubProps = {
  area: Area;
};

export function AreaStub({ area }: AreaStubProps) {
  return (
    <div data-area={area.id}>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid-subtle absolute inset-0 opacity-60" />
          <div
            className="absolute -left-20 -top-24 h-64 w-64 rounded-full opacity-25 blur-[90px]"
            style={{ backgroundColor: "var(--accent)" }}
          />
        </div>

        <div className="container-page pb-8 pt-8 md:pt-12">
          <nav aria-label="Você está aqui">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
              <li>
                <Link
                  href="/"
                  className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Painel
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text-soft">
                {area.label}
              </li>
            </ol>
          </nav>

          <header className="reveal mt-6 max-w-[48rem]">
            <Badge>{area.label}</Badge>
            <h1 className="mt-4 font-display text-display text-text">{area.label}</h1>
            <p className="mt-4 text-lead text-text-soft">{area.tagline}</p>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs text-text-muted">
              <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 tabular-nums">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                {area.subjects.length} {area.subjects.length === 1 ? "matéria" : "matérias"}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                Ensino médio completo
              </li>
            </ul>
          </header>
        </div>
      </div>

      <section aria-label={`Matérias de ${area.label}`} className="container-page py-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {area.subjects.map((subject, index) => (
            <SubjectCard
              key={subject.slug}
              areaId={area.id}
              subject={subject}
              index={index}
            />
          ))}
        </div>

        <div className="mt-10 border-t border-line pt-8">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line-ui bg-surface px-4 text-sm font-medium text-text transition-[background-color,transform] duration-base ease-standard hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
          >
            <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
            Voltar ao painel completo
          </Link>
        </div>
      </section>
    </div>
  );
}
