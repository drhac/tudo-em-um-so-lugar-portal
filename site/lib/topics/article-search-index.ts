/**
 * Proposta para lib/topics/article-search-index.ts no Codex Site Ed.
 * Índice só é montado a partir das lições efetivamente consumidas pelos leitores.
 * `credits` são deliberadamente ignorados; blocos de obras publicados entram.
 */
import { subjectTopics } from "@/lib/topics";
import { historyGroups } from "@/lib/historia";
import { artLessons } from "@/lib/topics/art-content";
import { statisticsLessons } from "@/lib/topics/statistics-content";
import { geographyLessons } from "@/lib/topics/geography-content";
import { biologyLessons } from "@/lib/topics/biology-content";
import { physicsLessons } from "@/lib/topics/physics-content";
import { chemistryLessons } from "@/lib/topics/chemistry-content";
import { mathLessons } from "@/lib/topics/math-content";
import { geometryLessons } from "@/lib/topics/geometry-content";
import { philosophyLessons } from "@/lib/topics/philosophy-content";
import { sociologyLessons } from "@/lib/topics/sociology-content";
import { historyLessons } from "@/lib/topics/history-content";
import { portugueseLessons } from "@/lib/topics/portuguese-content";
import { literatureLessons } from "@/lib/topics/literature-content";
import { redacaoLessons } from "@/lib/topics/redacao-content";
import { englishLessons } from "@/lib/topics/english-content";
import { spanishLessons } from "@/lib/topics/spanish-content";
import { lifeProjectLessons } from "@/lib/topics/life-project-content";
import { physicalEducationLessons } from "@/lib/topics/physical-education-content";
import { literatureWorks } from "@/lib/topics/literature-works";
import { workAdditions } from "@/lib/topics/work-additions";
import { historyWorkAdditions } from "@/lib/topics/history-work-additions";
import { compactLessonPages } from "@/lib/lesson-pages";

type Lesson = { pages: readonly string[]; credits?: string };
export type ArticleSearchHit = {
  subject: string; topic: string; topicName: string; section: string;
  text: string; href: string;
};

const lessonsBySubject: Record<string, Record<string, Lesson>> = {
  artes: artLessons, estatistica: statisticsLessons, geografia: geographyLessons, biologia: biologyLessons, fisica: physicsLessons, quimica: chemistryLessons,
  matematica: mathLessons, geometria: geometryLessons, filosofia: philosophyLessons, sociologia: sociologyLessons,
  portugues: portugueseLessons,
  literatura: literatureLessons,
  redacao: redacaoLessons,
  ingles: englishLessons,
  espanhol: spanishLessons,
  "projeto-de-vida": lifeProjectLessons,
  "educacao-fisica": physicalEducationLessons,
};

// Keep in sync with credit headings removed from the topic page before rendering.
function stripCredits(source: string): string {
  return source.replace(/^## (?:Créditos e fontes|Fontes e créditos|Referências bibliográficas)\s*\n([\s\S]*?)(?=\n## |$)/gmi, "").trim();
}

function plainText(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+/gm, "").replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/https?:\/\/\S+/g, "")
    .replace(/^\s*[-|>]+\s*/gm, "").replace(/\s+/g, " ").trim();
}

function sectionRecords(subject: string, topicSlug: string, topicName: string, page: string, pageIndex: number, base: string): ArticleSearchHit[] {
  const lines = page.split("\n");
  const sections: { title: string; body: string[]; ordinal: number }[] = [];
  let section: { title: string; body: string[]; ordinal: number } = { title: topicName, body: [], ordinal: 0 };
  // Match LessonReader: each H2/H3 gets an id in document order on its page.
  let headingOrdinal = 0;
  for (const line of lines) {
    const heading = line.match(/^#{2,3} (.+)$/);
    if (heading) {
      sections.push(section);
      section = { title: heading[1].replace(/^[0-9]+[.] /, "").replace(/[＊*]/g, ""), body: [], ordinal: ++headingOrdinal };
    } else if (!/^# /.test(line)) section.body.push(line);
  }
  sections.push(section);
  return sections.map((part) => {
    const id = part.ordinal ? `lesson-page-${pageIndex + 1}-section-${part.ordinal}` : "lesson-title";
    const query = part.ordinal ? `?page=${pageIndex}#${id}` : `?page=${pageIndex}#lesson-title`;
    return {
      subject, topic: topicSlug, topicName, section: part.title,
      text: plainText(`${part.title}\n${part.body.join(" ")}`),
      href: `${base}/${topicSlug}/${query}`,
    };
  }).filter((hit) => hit.text.length > 0);
}

const records: ArticleSearchHit[] = [];
for (const [subject, lessons] of Object.entries(lessonsBySubject)) {
  const info = subjectTopics[subject];
  if (!info) continue;
  const names = new Map(info.groups.flatMap((group) => group.topics.map((topic) => [topic.slug, topic.name] as const)));
  for (const [slug, lesson] of Object.entries(lessons)) {
    const additions = workAdditions[`${subject}/${slug}`]?.blocks.join("\n\n") ?? "";
    const pages = compactLessonPages(lesson.pages.map(stripCredits));
    if (additions) pages.push(`## Obras relacionadas\n\n${additions}`);
    pages.forEach((page, pageIndex) => records.push(...sectionRecords(subject, slug, names.get(slug) ?? slug, page, pageIndex, `/${info.area}/${subject}`)));
  }
}

const historyNames = new Map(historyGroups.flatMap((group) => group.topics.map((topic) => [topic.slug, topic.name] as const)));
for (const [slug, lesson] of Object.entries(historyLessons)) {
  const name = historyNames.get(slug) ?? slug;
  const pages = compactLessonPages(
    lesson.pages.map((page) =>
      page
        .replace(
          /^## (?:Créditos|Créditos e fontes|Fontes e créditos|Referências bibliográficas)\s*\n([\s\S]*?)(?=\n## |$)/gmi,
          "",
        )
        .trim(),
    ),
  );
  const addition = historyWorkAdditions[slug]?.page;
  if (addition) pages.push(addition);
  pages.forEach((page, pageIndex) => records.push(...sectionRecords("historia", slug, name, page, pageIndex, "/humanas/historia")));
}

const literatureTopicNames = new Map(
  (subjectTopics.literatura?.groups ?? []).flatMap((group) =>
    group.topics.map((topic) => [topic.slug, topic.name] as const),
  ),
);
for (const work of literatureWorks) {
  records.push({
    subject: "literatura",
    topic: work.topicSlug,
    topicName: literatureTopicNames.get(work.topicSlug) ?? work.topicSlug,
    section: `${work.title} — ${work.author} (${work.exams.join(", ")})`,
    text: plainText(
      `${work.title} ${work.author} ${work.school} ${work.exams.join(" ")} ${work.genre} ${work.summary} ${work.charactersOrFocus ?? ""} ${work.examTips}`,
    ),
    href: `/outros/literatura/${work.topicSlug}/#obras-vestibulares-titulo`,
  });
}

export function articleSearchIndex(subject: string): ArticleSearchHit[] {
  return records.filter((record) => record.subject === subject);
}

