import Schools from "./philosophy-content/escolas-filosoficas";
import lesson0 from "./philosophy-content/aristoteles";
import lesson1 from "./philosophy-content/empirismo";
import lesson2 from "./philosophy-content/escola-de-frankfurt";
import lesson3 from "./philosophy-content/escolastica-e-tomas-de-aquino";
import lesson4 from "./philosophy-content/etica-e-politica-contemporanea";
import lesson5 from "./philosophy-content/existencialismo";
import lesson6 from "./philosophy-content/hegel-e-a-dialetica";
import lesson7 from "./philosophy-content/helenismo-e-estoicismo";
import lesson8 from "./philosophy-content/kant-e-o-criticismo";
import lesson9 from "./philosophy-content/nietzsche";
import lesson10 from "./philosophy-content/patristica-e-agostinho";
import lesson11 from "./philosophy-content/pre-socraticos";
import lesson12 from "./philosophy-content/racionalismo";
import lesson13 from "./philosophy-content/socrates-e-platao";

export const philosophyLessons: Record<string, { pages: readonly string[]; credits: string }> = {
  "escolas-filosoficas": Schools,
  "aristoteles": lesson0,
  "empirismo": lesson1,
  "escola-de-frankfurt": lesson2,
  "escolastica-e-tomas-de-aquino": lesson3,
  "etica-e-politica-contemporanea": lesson4,
  "existencialismo": lesson5,
  "hegel-e-a-dialetica": lesson6,
  "helenismo-e-estoicismo": lesson7,
  "kant-e-o-criticismo": lesson8,
  "nietzsche": lesson9,
  "patristica-e-agostinho": lesson10,
  "pre-socraticos": lesson11,
  "racionalismo": lesson12,
  "socrates-e-platao": lesson13,
};

