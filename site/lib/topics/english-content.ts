import verbToBeEPronomes from "./english-content/verb-to-be-e-pronomes";
import presenteSimplesEContinuo from "./english-content/presente-simples-e-continuo";
import passadoSimplesEContinuo from "./english-content/passado-simples-e-continuo";
import presentPerfect from "./english-content/present-perfect";
import futuroEModais from "./english-content/futuro-e-modais";
import skimmingEScanning from "./english-content/skimming-e-scanning";
import vocabularioPorContexto from "./english-content/vocabulario-por-contexto";
import cognatosEFalsosCognatos from "./english-content/cognatos-e-falsos-cognatos";
import conectivosECoesao from "./english-content/conectivos-e-coesao";
import estrategiasDeLeituraNoEnem from "./english-content/estrategias-de-leitura-no-enem";
import escritaDeEmailsETextos from "./english-content/escrita-de-emails-e-textos";
import listeningEPronuncia from "./english-content/listening-e-pronuncia";
import culturaAnglofona from "./english-content/cultura-anglofona";
import phrasalVerbsEExpressoes from "./english-content/phrasal-verbs-e-expressoes";
import inglesNoTrabalhoETecnologia from "./english-content/ingles-no-trabalho-e-tecnologia";

export type EnglishLesson = { pages: readonly string[]; credits: string };

export const englishLessons: Record<string, EnglishLesson> = {
  "verb-to-be-e-pronomes": verbToBeEPronomes,
  "presente-simples-e-continuo": presenteSimplesEContinuo,
  "passado-simples-e-continuo": passadoSimplesEContinuo,
  "present-perfect": presentPerfect,
  "futuro-e-modais": futuroEModais,
  "skimming-e-scanning": skimmingEScanning,
  "vocabulario-por-contexto": vocabularioPorContexto,
  "cognatos-e-falsos-cognatos": cognatosEFalsosCognatos,
  "conectivos-e-coesao": conectivosECoesao,
  "estrategias-de-leitura-no-enem": estrategiasDeLeituraNoEnem,
  "escrita-de-emails-e-textos": escritaDeEmailsETextos,
  "listening-e-pronuncia": listeningEPronuncia,
  "cultura-anglofona": culturaAnglofona,
  "phrasal-verbs-e-expressoes": phrasalVerbsEExpressoes,
  "ingles-no-trabalho-e-tecnologia": inglesNoTrabalhoETecnologia,
};

export function getEnglishLesson(slug: string): EnglishLesson | undefined {
  return englishLessons[slug];
}
