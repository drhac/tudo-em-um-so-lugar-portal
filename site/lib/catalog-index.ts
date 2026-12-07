import { areas, type AreaId } from "./subjects";
import { allHistoryTopics } from "./historia";
import { allTopicsOf } from "./topics";

export type CatalogLessonItem = {
  title: string;
  description: string;
  href: string;
  areaId: AreaId;
  areaLabel: string;
  subjectSlug: string;
  subjectName: string;
  year?: 1 | 2 | 3;
};

export type SubjectCatalogMeta = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  href: string;
  areaId: AreaId;
  areaLabel: string;
  lessonHrefs: string[];
  kind: "lessons" | "tools";
  toolCount?: number;
};

export const SUBJECT_CATALOG: SubjectCatalogMeta[] = areas.flatMap((area) =>
  area.subjects.map((subject) => {
    const href = subject.href ?? `/${area.id}/${subject.slug}/`;
    if (subject.slug === "matematica-financeira") {
      return {
        slug: subject.slug,
        name: subject.name,
        description: subject.description,
        icon: subject.icon,
        href,
        areaId: area.id,
        areaLabel: area.label,
        lessonHrefs: [],
        kind: "tools" as const,
        toolCount: 8,
      };
    }

    if (subject.slug === "historia") {
      return {
        slug: subject.slug,
        name: subject.name,
        description: subject.description,
        icon: subject.icon,
        href,
        areaId: area.id,
        areaLabel: area.label,
        lessonHrefs: allHistoryTopics.map((topic) => `/humanas/historia/${topic.slug}/`),
        kind: "lessons" as const,
      };
    }

    const topics = allTopicsOf(subject.slug);
    return {
      slug: subject.slug,
      name: subject.name,
      description: subject.description,
      icon: subject.icon,
      href,
      areaId: area.id,
      areaLabel: area.label,
      lessonHrefs: topics.map((topic) => `/${area.id}/${subject.slug}/${topic.slug}/`),
      kind: "lessons" as const,
    };
  }),
);

const SUBJECT_BY_SLUG = new Map<string, SubjectCatalogMeta>(
  SUBJECT_CATALOG.map((item) => [item.slug, item]),
);

export function getSubjectCatalogMeta(slug: string): SubjectCatalogMeta | undefined {
  return SUBJECT_BY_SLUG.get(slug);
}

export const ALL_CATALOG_LESSONS: CatalogLessonItem[] = areas.flatMap((area) =>
  area.subjects.flatMap((subject) => {
    if (subject.slug === "matematica-financeira") return [];
    if (subject.slug === "historia") {
      return allHistoryTopics.map((topic) => ({
        title: topic.name,
        description: topic.description,
        href: `/humanas/historia/${topic.slug}/`,
        areaId: area.id,
        areaLabel: area.label,
        subjectSlug: subject.slug,
        subjectName: subject.name,
        year: topic.year,
      }));
    }
    return allTopicsOf(subject.slug).map((topic) => ({
      title: topic.name,
      description: topic.description,
      href: `/${area.id}/${subject.slug}/${topic.slug}/`,
      areaId: area.id,
      areaLabel: area.label,
      subjectSlug: subject.slug,
      subjectName: subject.name,
      year: topic.year,
    }));
  }),
);

export const TOTAL_CATALOG_LESSONS = ALL_CATALOG_LESSONS.length;

const LESSON_BY_HREF = new Map<string, CatalogLessonItem>(
  ALL_CATALOG_LESSONS.map((lesson) => [lesson.href, lesson]),
);

export function getCatalogLessonByHref(href: string): CatalogLessonItem | undefined {
  const clean = href.split("?")[0].split("#")[0];
  const normalized = clean.endsWith("/") ? clean : `${clean}/`;
  return LESSON_BY_HREF.get(normalized);
}
