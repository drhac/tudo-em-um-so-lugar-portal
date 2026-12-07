import saludosYPresentaciones from "./spanish-content/saludos-y-presentaciones";
import alfabetoEPronuncia from "./spanish-content/alfabeto-e-pronuncia";
import artigosGeneroENumero from "./spanish-content/artigos-genero-e-numero";
import presenteDoIndicativo from "./spanish-content/presente-do-indicativo";
import verbosReflexivosECotidiano from "./spanish-content/verbos-reflexivos-e-cotidiano";
import preteritoPerfecto from "./spanish-content/preterito-perfecto";
import preteritoIndefinidoEImperfecto from "./spanish-content/preterito-indefinido-e-imperfecto";
import futuroECondicional from "./spanish-content/futuro-e-condicional";
import subjuntivo from "./spanish-content/subjuntivo";
import comparativosESuperlativos from "./spanish-content/comparativos-e-superlativos";
import compreensaoDeTextos from "./spanish-content/compreensao-de-textos";
import producaoEscrita from "./spanish-content/producao-escrita";
import culturaHispanoAmericana from "./spanish-content/cultura-hispano-americana";
import falsosAmigosEVocabulario from "./spanish-content/falsos-amigos-e-vocabulario";
import espanholNoEnem from "./spanish-content/espanhol-no-enem";

export type SpanishLesson = { pages: readonly string[]; credits: string };

export const spanishLessons: Record<string, SpanishLesson> = {
  "saludos-y-presentaciones": saludosYPresentaciones,
  "alfabeto-e-pronuncia": alfabetoEPronuncia,
  "artigos-genero-e-numero": artigosGeneroENumero,
  "presente-do-indicativo": presenteDoIndicativo,
  "verbos-reflexivos-e-cotidiano": verbosReflexivosECotidiano,
  "preterito-perfecto": preteritoPerfecto,
  "preterito-indefinido-e-imperfecto": preteritoIndefinidoEImperfecto,
  "futuro-e-condicional": futuroECondicional,
  subjuntivo,
  "comparativos-e-superlativos": comparativosESuperlativos,
  "compreensao-de-textos": compreensaoDeTextos,
  "producao-escrita": producaoEscrita,
  "cultura-hispano-americana": culturaHispanoAmericana,
  "falsos-amigos-e-vocabulario": falsosAmigosEVocabulario,
  "espanhol-no-enem": espanholNoEnem,
};

export function getSpanishLesson(slug: string): SpanishLesson | undefined {
  return spanishLessons[slug];
}
