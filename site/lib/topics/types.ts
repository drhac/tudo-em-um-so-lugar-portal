import type { AreaId } from "@/lib/subjects";

export type TopicYear = 1 | 2 | 3;

export type Topic = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  /** Ano escolar sugerido. Opcional: matérias sem série fixa não exibem o rótulo. */
  year?: TopicYear;
};

export type TopicGroup = {
  id: string;
  label: string;
  tagline: string;
  topics: Topic[];
};

/** Índice de uma matéria: identidade, texto de abertura e blocos de tópicos. */
export type SubjectTopics = {
  area: AreaId;
  slug: string;
  name: string;
  tagline: string;
  intro: string;
  keywords: string[];
  groups: TopicGroup[];
};
