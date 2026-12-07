import { statisticsTopicSequences } from "./statistics-content/foundation";
import Lesson0 from "./statistics-content/probabilidade-condicional";
import Lesson1 from "./statistics-content/distribuicoes-e-esperanca";
import Lesson2 from "./statistics-content/amostragem-e-vies";
import Lesson3 from "./statistics-content/intervalo-de-confianca";
import Lesson4 from "./statistics-content/correlacao-e-regressao";
import Lesson5 from "./statistics-content/interpretacao-critica-de-pesquisas";
export const statisticsLessons: Record<string, { pages: readonly string[]; credits: string }> = {
  ...statisticsTopicSequences,
  "probabilidade-condicional": Lesson0,
  "distribuicoes-e-esperanca": Lesson1,
  "amostragem-e-vies": Lesson2,
  "intervalo-de-confianca": Lesson3,
  "correlacao-e-regressao": Lesson4,
  "interpretacao-critica-de-pesquisas": Lesson5,
};
