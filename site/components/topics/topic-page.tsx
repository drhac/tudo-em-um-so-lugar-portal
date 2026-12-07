import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";

import { absoluteUrl } from "@/lib/site";
import { getArea } from "@/lib/subjects";
import { allTopicsOf, getGroupOf, getSubjectTopics, getTopicOf } from "@/lib/topics";
import { yearLabels } from "@/lib/historia";
import { TopicIcon } from "./topic-icon";
import { LessonReader } from "./lesson-reader";
import { compactLessonPages } from "@/lib/lesson-pages";
import { artLessons } from "@/lib/topics/art-content";
import { ArtworkFigure } from "./artwork-figure";
import { statisticsLessons } from "@/lib/topics/statistics-content";
import { geographyLessons } from "@/lib/topics/geography-content";
import { biologyLessons } from "@/lib/topics/biology-content";
import { physicsLessons } from "@/lib/topics/physics-content";
import { chemistryLessons } from "@/lib/topics/chemistry-content";
import { mathLessons } from "@/lib/topics/math-content";
import { geometryLessons } from "@/lib/topics/geometry-content";
import { StatisticsVisual } from "./statistics-visual";
import { GeometryVisual } from "./geometry-visual";
import { ChemistryVisual } from "./chemistry-visual";
import { PhysicsVisual } from "./physics-visual";
import { BiologyVisual } from "./biology-visual";
import { GeographyVisual } from "./geography-visual";
import { philosophyLessons } from "@/lib/topics/philosophy-content";
import { sociologyLessons } from "@/lib/topics/sociology-content";
import { portugueseLessons } from "@/lib/topics/portuguese-content";
import { literatureLessons } from "@/lib/topics/literature-content";
import { redacaoLessons } from "@/lib/topics/redacao-content";
import { englishLessons } from "@/lib/topics/english-content";
import { spanishLessons } from "@/lib/topics/spanish-content";
import { lifeProjectLessons } from "@/lib/topics/life-project-content";
import { physicalEducationLessons } from "@/lib/topics/physical-education-content";
import { LiteratureWorksPanel } from "./literature-works-panel";
import { workAdditions } from "@/lib/topics/work-additions";
import { nextTopicSlug, previousTopicSlug } from "@/lib/topics/topic-sequences";
import { SubjectSearch } from "./subject-search";
import { articleSearchIndex } from "@/lib/topics/article-search-index";

type PageProps = {
  params: Promise<{ topico: string }>;
};

export function buildTopicParams(slug: string) {
  return allTopicsOf(slug).map((topic) => ({ topico: topic.slug }));
}

export function buildTopicMetadata(slug: string, topico: string): Metadata {
  const subject = getSubjectTopics(slug);
  const topic = getTopicOf(slug, topico);
  if (!subject || !topic) return { robots: { index: false, follow: true } };

  const year = topic.year ? ` do ${yearLabels[topic.year]}` : "";
  const title = `${topic.name} — ${subject.name}`;
  const description = `${topic.description} Tópico de ${subject.name}${year} do ensino médio.`;
  const path = `/${subject.area}/${subject.slug}/${topic.slug}/`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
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
          alt: `${topic.name} — ${subject.name} do ensino médio`,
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

export async function TopicPage({ slug, topico }: { slug: string; topico: string }) {
  const subject = getSubjectTopics(slug);
  if (!subject) notFound();

  const topic = getTopicOf(slug, topico);
  if (!topic) notFound();

  const area = getArea(subject.area);
  const areaLabel = area?.label ?? subject.area;
  const group = getGroupOf(slug, topico);
  const related = group
    ? group.topics.filter((item) => item.slug !== topico).slice(0, 6)
    : [];
  const artLesson = slug === "artes" ? artLessons[topico] : undefined;
  const statisticsLesson = slug === "estatistica" ? statisticsLessons[topico] : undefined;
  const geographyLesson = slug === "geografia" ? geographyLessons[topico] : undefined;
  const biologyLesson = slug === "biologia" ? biologyLessons[topico] : undefined;
  const physicsLesson = slug === "fisica" ? physicsLessons[topico] : undefined;
  const chemistryLesson = slug === "quimica" ? chemistryLessons[topico] : undefined;
  const mathLesson = slug === "matematica" ? mathLessons[topico] : undefined;
  const philosophyLesson = slug === "filosofia" ? philosophyLessons[topico] : undefined;
  const sociologyLesson = slug === "sociologia" ? sociologyLessons[topico] : undefined;
  const geometryLesson = slug === "geometria" ? geometryLessons[topico] : undefined;
  const portugueseLesson = slug === "portugues" ? portugueseLessons[topico] : undefined;
  const literatureLesson = slug === "literatura" ? literatureLessons[topico] : undefined;
  const redacaoLesson = slug === "redacao" ? redacaoLessons[topico] : undefined;
  const englishLesson = slug === "ingles" ? englishLessons[topico] : undefined;
  const spanishLesson = slug === "espanhol" ? spanishLessons[topico] : undefined;
  const lifeProjectLesson = slug === "projeto-de-vida" ? lifeProjectLessons[topico] : undefined;
  const physicalEducationLesson = slug === "educacao-fisica" ? physicalEducationLessons[topico] : undefined;
  const lesson = biologyLesson ?? physicsLesson ?? chemistryLesson ?? mathLesson ?? geometryLesson ?? philosophyLesson ?? sociologyLesson ?? geographyLesson ?? statisticsLesson ?? artLesson ?? portugueseLesson ?? literatureLesson ?? redacaoLesson ?? englishLesson ?? spanishLesson ?? lifeProjectLesson ?? physicalEducationLesson;
  const works = workAdditions[`${slug}/${topico}`];
  const embeddedCredits: string[] = [];
  const cleanPages = lesson
    ? compactLessonPages(
        lesson.pages.map((page) =>
          page
            .replace(
              /^## (?:Créditos e fontes|Fontes e créditos|Referências bibliográficas)\s*\n([\s\S]*?)(?=\n## |$)/gmi,
              (_, sources: string) => {
                embeddedCredits.push(sources.trim());
                return "";
              },
            )
            .trim(),
        ),
      )
    : undefined;
  const lessonPages = cleanPages && works ? [...cleanPages, `## Obras relacionadas\n\n${works.blocks.join("\n\n")}`] : cleanPages;
  const lessonCredits = lesson ? [lesson.credits, ...embeddedCredits, ...(works ? works.sources : [])].filter(Boolean).join("\n\n") : undefined;
  const followingSlug = nextTopicSlug(slug, topico);
  const followingTopic = followingSlug ? getTopicOf(slug, followingSlug) : undefined;
  const previousSlug = previousTopicSlug(slug, topico);
  const previousTopic = previousSlug ? getTopicOf(slug, previousSlug) : undefined;

  const ARTWORK_SLUGS = new Set([
    "elementos-das-artes-visuais",
    "renascimento-e-barroco",
    "leitura-de-obras",
    "arte-brasileira",
  ]);
  const CHEMISTRY_LAB_SLUGS = new Set([
    "estrutura-atomica",
    "tabela-periodica",
    "ligacoes-quimicas",
    "solucoes-e-concentracao",
    "funcoes-inorganicas",
  ]);
  const PHYSICS_LAB_SLUGS = new Set([
    "cinematica",
    "circuitos-eletricos",
    "optica-geometrica",
    "ondulatoria",
  ]);
  const BIOLOGY_LAB_SLUGS = new Set(["celulas-e-organelas", "divisao-celular"]);
  const GEOGRAPHY_LAB_SLUGS = new Set(["biomas-e-dominios", "cartografia"]);

  let visualLab: ReactNode = null;
  if (lesson) {
    if (slug === "artes" && ARTWORK_SLUGS.has(topico)) {
      visualLab = <ArtworkFigure slug={topico} />;
    } else if (slug === "estatistica") {
      visualLab = <StatisticsVisual key={topico} slug={topico} className="w-full" />;
    } else if (slug === "geometria") {
      visualLab = <GeometryVisual key={topico} slug={topico} className="w-full" />;
    } else if (slug === "quimica" && CHEMISTRY_LAB_SLUGS.has(topico)) {
      visualLab = <ChemistryVisual key={topico} slug={topico} className="w-full" />;
    } else if (slug === "fisica" && PHYSICS_LAB_SLUGS.has(topico)) {
      visualLab = <PhysicsVisual key={topico} slug={topico} className="w-full" />;
    } else if (slug === "biologia" && BIOLOGY_LAB_SLUGS.has(topico)) {
      visualLab = <BiologyVisual key={topico} slug={topico} className="w-full" />;
    } else if (slug === "geografia" && GEOGRAPHY_LAB_SLUGS.has(topico)) {
      visualLab = <GeographyVisual key={topico} slug={topico} className="w-full" />;
    } else if (slug === "literatura") {
      visualLab = <LiteratureWorksPanel key={topico} topicSlug={topico} />;
    }
  }

  return (
    <div data-area={subject.area} className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden">
        <div
          className="absolute left-1/2 -top-28 h-64 w-96 -translate-x-1/2 rounded-full opacity-20 blur-[100px]"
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
              href={`/${subject.area}/`}
              className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {areaLabel}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/${subject.area}/${subject.slug}/`}
              className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {subject.name}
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
          {topic.year ? (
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
          ) : null}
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

      <SubjectSearch hits={articleSearchIndex(slug)} topics={allTopicsOf(slug)} basePath={`/${subject.area}/${subject.slug}`} subject={subject.name} />

      {lesson ? (
        <LessonReader
          pages={lessonPages ?? lesson.pages}
          credits={lessonCredits ?? lesson.credits}
          subjectSlug={slug}
          topicSlug={topico}
          visualLab={visualLab}
          previousTopic={previousTopic ? { href: `/${subject.area}/${subject.slug}/${previousTopic.slug}/`, title: previousTopic.name } : undefined}
          nextTopic={followingTopic ? { href: `/${subject.area}/${subject.slug}/${followingTopic.slug}/`, title: followingTopic.name } : undefined}
        />
      ) : (
      <section
        aria-labelledby="conteudo-titulo"
        className="mt-8 w-full rounded-xl border border-line bg-surface p-6 shadow-card"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-surface-2 text-text-muted"
          >
            <Clock size={18} strokeWidth={1.75} />
          </span>
          <div>
            <h2 id="conteudo-titulo" className="text-h3 text-text">
              Conteúdo em breve
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-text-soft">
              Este tópico já tem página e rota próprias. Resumos, exemplos e exercícios serão
              adicionados quando a base de dados do site for conectada.
            </p>
            <p className="mt-2 text-xs text-text-muted">
              Estrutura pronta: título, descrição, matéria e vínculo com o bloco{" "}
              {group ? `“${group.label}”` : `de ${subject.name}`}.
            </p>
          </div>
        </div>
      </section>
      )}

      {!lesson && (previousTopic || followingTopic) && <nav aria-label="Navegação entre tópicos" className="mt-6 flex w-full flex-wrap justify-between gap-4">
        {previousTopic && <Link href={`/${subject.area}/${subject.slug}/${previousTopic.slug}/`} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-ui px-4 text-sm font-semibold text-text hover:bg-surface-2"><ArrowLeft size={17} aria-hidden="true" /> Tópico anterior: {previousTopic.name}</Link>}
        {followingTopic && <Link href={`/${subject.area}/${subject.slug}/${followingTopic.slug}/`} className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-md bg-text px-4 text-sm font-semibold text-inverse">Próximo tópico: {followingTopic.name} <ArrowUpRight size={17} aria-hidden="true" /></Link>}
      </nav>}
      {related.length > 0 ? (
        <section aria-labelledby="relacionados-titulo" className="mt-10 w-full">
          <h2 id="relacionados-titulo" className="text-h3 text-text">
            Outros tópicos deste bloco
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/${subject.area}/${subject.slug}/${item.slug}/`}
                  className="group flex h-full items-center gap-3 rounded-lg border border-line bg-surface p-3 transition-[background-color,border-color] duration-base ease-standard hover:border-line-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <span className="text-[var(--accent-text)]">
                    <TopicIcon name={item.icon} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-text">{item.name}</span>
                    <span className="mt-0.5 block text-xs text-text-muted">
                      {item.year ? yearLabels[item.year] : subject.name}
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
          href={`/${subject.area}/${subject.slug}/`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair transition-[background-color,transform] duration-base ease-standard hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] active:shadow-press"
        >
          <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          Todos os tópicos de {subject.name}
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












