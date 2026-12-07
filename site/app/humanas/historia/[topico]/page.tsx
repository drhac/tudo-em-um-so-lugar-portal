import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";

import { absoluteUrl } from "@/lib/site";
import {
  allHistoryTopics,
  getHistoryGroupOf,
  getHistoryTopic,
  yearLabels,
} from "@/lib/historia";
import { TopicIcon } from "@/components/topics/topic-icon";
import { LessonReader } from "@/components/topics/lesson-reader";
import { historyLessons } from "@/lib/topics/history-content";
import { historyWorkAdditions } from "@/lib/topics/history-work-additions";
import { nextTopicSlug, previousTopicSlug } from "@/lib/topics/topic-sequences";
import { SubjectSearch } from "@/components/topics/subject-search";
import { articleSearchIndex } from "@/lib/topics/article-search-index";

type PageProps = {
  params: Promise<{ topico: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return allHistoryTopics.map((topic) => ({ topico: topic.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { topico } = await params;
  const topic = getHistoryTopic(topico);
  if (!topic) return { robots: { index: false, follow: true } };

  const title = `${topic.name} — História`;
  const description = `${topic.description} Tópico de História do ${yearLabels[topic.year]} do ensino médio.`;

  return {
    title: topic.name,
    description,
    alternates: { canonical: `/humanas/historia/${topic.slug}/` },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      siteName: "Tudo em um só lugar",
      title,
      description,
      url: absoluteUrl(`/humanas/historia/${topic.slug}/`),
      images: [
        {
          url: "/og/home.png",
          width: 1200,
          height: 630,
          alt: `${topic.name} — História do ensino médio`,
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

export default async function HistoryTopicPage({ params }: PageProps) {
  const { topico } = await params;
  const topic = getHistoryTopic(topico);
  if (!topic) notFound();

  const group = getHistoryGroupOf(topico);
  const related = group ? group.topics.filter((item) => item.slug !== topico).slice(0, 6) : [];
  const lesson = historyLessons[topico];
  const works = historyWorkAdditions[topico];
  const embeddedCredits: string[] = [];
  const cleanPages = lesson?.pages.map((page) => page.replace(/^## (?:Créditos|Créditos e fontes|Fontes e créditos|Referências bibliográficas)\s*\n([\s\S]*?)(?=\n## |$)/gmi, (_, sources: string) => {
    embeddedCredits.push(sources.trim());
    return "";
  }).trim()).filter(Boolean);
  const finalPages = cleanPages && works ? [...cleanPages, works.page] : cleanPages;
  const finalCredits = lesson ? [lesson.credits, ...embeddedCredits, ...(works ? [works.credits] : [])].filter(Boolean).join("\n\n") : undefined;
  const followingSlug = lesson ? nextTopicSlug("historia", topico) : undefined;
  const followingTopic = followingSlug ? getHistoryTopic(followingSlug) : undefined;
  const previousSlug = lesson ? previousTopicSlug("historia", topico) : undefined;
  const previousTopic = previousSlug ? getHistoryTopic(previousSlug) : undefined;

  return (
    <div data-area="humanas" className="relative isolate overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden">
        <div
          className="mx-auto h-64 w-[36rem] -translate-y-24 rounded-full opacity-20 blur-[100px]"
          style={{ backgroundColor: "var(--accent)" }}
        />
      </div>
      <div className="container-page pb-16 pt-8 md:pt-12">
      <div className="mx-auto w-full max-w-[52rem]">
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
              href="/humanas/"
              className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              Humanas
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href="/humanas/historia/"
              className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              História
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-text-soft">
            {topic.name}
          </li>
        </ol>
      </nav>

      <div className="mt-6 w-full">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold"
            style={{
              backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)",
              color: "var(--accent-text)",
              boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent)",
            }}
          >
            {yearLabels[topic.year]}
          </span>
          {group ? (
            <span className="inline-flex h-6 items-center rounded-full border border-line px-2.5 text-xs text-text-muted">
              {group.label}
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-md text-[var(--accent-text)]"
            style={{
              backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)",
              boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent)",
            }}
          >
            <TopicIcon name={topic.icon} size={24} />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-display text-text">{topic.name}</h1>
            <p className="mt-2 text-lead text-text-soft">{topic.description}</p>
          </div>
        </div>
      </div>

      <SubjectSearch hits={articleSearchIndex("historia")} topics={allHistoryTopics} basePath="/humanas/historia" subject="História" />

      {lesson ? (
        <LessonReader
          subjectSlug="historia"
          topicSlug={topico}
          previousTopic={previousTopic ? { href: `/humanas/historia/${previousTopic.slug}/`, title: previousTopic.name } : undefined}
          pages={finalPages ?? lesson.pages}
          credits={finalCredits ?? lesson.credits}
          nextTopic={followingTopic ? { href: `/humanas/historia/${followingTopic.slug}/`, title: followingTopic.name } : undefined}
        />
      ) : (
        <section className="mt-8 w-full rounded-xl border border-line bg-surface p-6" aria-labelledby="conteudo-titulo">
          <h2 id="conteudo-titulo" className="text-h3 text-text">Conteúdo em breve</h2>
        </section>
      )}
      {related.length > 0 ? (
        <section aria-labelledby="relacionados-titulo" className="mt-10 w-full">
          <h2 id="relacionados-titulo" className="text-h3 text-text">
            Outros tópicos deste bloco
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/humanas/historia/${item.slug}/`}
                  className="group flex h-full items-center gap-3 rounded-lg border border-line bg-surface p-3 transition-[background-color,border-color] duration-base ease-standard hover:border-line-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <span className="text-[var(--accent-text)]">
                    <TopicIcon name={item.icon} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-text">{item.name}</span>
                    <span className="mt-0.5 block text-xs text-text-muted">
                      {yearLabels[item.year]}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    focusable="false"
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-text-muted transition-[transform,color] duration-base ease-standard group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/humanas/historia/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair transition-[background-color,transform] duration-base ease-standard hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] active:shadow-press"
        >
          <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          Todos os tópicos de História
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-md border border-line-ui px-4 text-sm text-text transition-[background-color,transform] duration-base ease-standard hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
        >
          Voltar ao painel
        </Link>
      </div>
      </div>
      </div>
    </div>
  );
}





