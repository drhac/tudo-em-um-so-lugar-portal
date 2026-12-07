import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { absoluteUrl } from "@/lib/site";
import { getArea } from "@/lib/subjects";
import { getSubjectTopics } from "@/lib/topics";
import { Badge } from "@/components/ui/badge";
import { TopicBrowser } from "./topic-browser";

export function buildSubjectMetadata(slug: string): Metadata {
  const subject = getSubjectTopics(slug);
  if (!subject) return { robots: { index: false, follow: true } };

  const title = `${subject.name} — tópicos do ensino médio`;
  const description = `${subject.intro} Tópicos de ${subject.name} do ensino médio organizados por bloco.`;
  const path = `/${subject.area}/${subject.slug}/`;

  return {
    title,
    description,
    keywords: subject.keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: "Tudo em um só lugar",
      title,
      description,
      url: absoluteUrl(path),
      images: [
        {
          url: "/og/home.png",
          width: 1200,
          height: 630,
          alt: `Tópicos de ${subject.name} do ensino médio`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/home.png"],
    },
  };
}

export function SubjectTopicsPage({ slug }: { slug: string }) {
  const subject = getSubjectTopics(slug);
  if (!subject) notFound();

  const area = getArea(subject.area);
  const areaLabel = area?.label ?? subject.area;
  const totalTopics = subject.groups.reduce((total, group) => total + group.topics.length, 0);
  const hasYears = subject.groups.some((group) => group.topics.some((topic) => topic.year));

  return (
    <div data-area={subject.area}>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid-subtle absolute inset-0 opacity-60" />
          <div
            className="absolute -left-20 -top-24 h-64 w-64 rounded-full opacity-25 blur-[90px]"
            style={{ backgroundColor: "var(--accent)" }}
          />
        </div>
        <div className="container-page pb-10 pt-8 md:pt-12">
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
            <li>
              <Link
                href={`/${subject.area}/`}
                className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                {areaLabel}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-text-soft">
              {subject.name}
            </li>
          </ol>
        </nav>

        <header className="mt-6 max-w-[48rem]">
          <Badge>{areaLabel}</Badge>
          <h1 className="mt-4 font-display text-display text-text">{subject.name}</h1>
          <p className="mt-4 text-lead text-text-soft">{subject.intro}</p>
          <ul className="mt-5 flex flex-wrap gap-2 text-xs text-text-muted">
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              {totalTopics} tópicos
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              {subject.groups.length} blocos
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              {hasYears ? "1º ao 3º ano" : "Ensino médio"}
            </li>
          </ul>
        </header>
        </div>
      </div>

      <TopicBrowser groups={subject.groups} basePath={`/${subject.area}/${subject.slug}`} />

      <div className="container-page py-10">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line-ui px-4 text-sm text-text transition-[background-color,transform] duration-base ease-standard hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
          >
            <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
            Voltar ao painel
          </Link>
          <Link
            href={`/${subject.area}/`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair transition-[background-color,transform] duration-base ease-standard hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] active:shadow-press"
          >
            Ver outras matérias de {areaLabel}
            <ArrowUpRight aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
