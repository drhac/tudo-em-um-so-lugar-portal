import type { SubjectTopics, Topic } from "./types";

import { artes } from "./artes";
import { biologia } from "./biologia";
import { educacaoFisica } from "./educacao-fisica";
import { espanhol } from "./espanhol";
import { estatistica } from "./estatistica";
import { filosofia } from "./filosofia";
import { fisica } from "./fisica";
import { geografia } from "./geografia";
import { geometria } from "./geometria";
import { ingles } from "./ingles";
import { literatura } from "./literatura";
import { matematica } from "./matematica";
import { portugues } from "./portugues";
import { projetoDeVida } from "./projeto-de-vida";
import { quimica } from "./quimica";
import { redacao } from "./redacao";
import { sociologia } from "./sociologia";

/**
 * Índice de tópicos por matéria. A chave é o slug usado na URL
 * (`/{area}/{slug}/`). História e Matemática Financeira ficam de fora:
 * já têm páginas próprias em `app/humanas/historia` e `app/exatas/matematica-financeira`.
 */
export const subjectTopics: Record<string, SubjectTopics> = {
  filosofia,
  geografia,
  sociologia,
  estatistica,
  geometria,
  matematica,
  biologia,
  fisica,
  quimica,
  artes,
  "educacao-fisica": educacaoFisica,
  espanhol,
  ingles,
  literatura,
  portugues,
  "projeto-de-vida": projetoDeVida,
  redacao,
};

export const subjectsWithTopics: SubjectTopics[] = Object.values(subjectTopics);

export const totalTopics = subjectsWithTopics.reduce(
  (total, subject) => total + subject.groups.reduce((sum, group) => sum + group.topics.length, 0),
  0,
);

export function getSubjectTopics(slug: string): SubjectTopics | undefined {
  return subjectTopics[slug];
}

export function allTopicsOf(slug: string): Topic[] {
  const subject = getSubjectTopics(slug);
  if (!subject) return [];
  return subject.groups.flatMap((group) => group.topics);
}

export function getTopicOf(subjectSlug: string, topicSlug: string): Topic | undefined {
  return allTopicsOf(subjectSlug).find((topic) => topic.slug === topicSlug);
}

export function getGroupOf(subjectSlug: string, topicSlug: string) {
  return getSubjectTopics(subjectSlug)?.groups.find((group) =>
    group.topics.some((topic) => topic.slug === topicSlug),
  );
}

/** Rotas estáticas para `generateStaticParams` das páginas de matéria. */
export function subjectRouteParams(): { area: string; materia: string }[] {
  return subjectsWithTopics.map((subject) => ({ area: subject.area, materia: subject.slug }));
}

/** Rotas estáticas para `generateStaticParams` das páginas de tópico. */
export function topicRouteParams(): { area: string; materia: string; topico: string }[] {
  return subjectsWithTopics.flatMap((subject) =>
    subject.groups.flatMap((group) =>
      group.topics.map((topic) => ({
        area: subject.area,
        materia: subject.slug,
        topico: topic.slug,
      })),
    ),
  );
}

/** Caminhos completos no formato do sitemap (sem barra inicial). */
export function subjectTopicPaths(): string[] {
  return subjectsWithTopics.flatMap((subject) => [
    `${subject.area}/${subject.slug}/`,
    ...subject.groups.flatMap((group) =>
      group.topics.map((topic) => `${subject.area}/${subject.slug}/${topic.slug}/`),
    ),
  ]);
}
