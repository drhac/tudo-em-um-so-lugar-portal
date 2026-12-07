import lesson0 from "./geometry-content/angulos-e-retas";
import lesson1 from "./geometry-content/areas-e-perimetros";
import lesson2 from "./geometry-content/ciclo-trigonometrico";
import lesson3 from "./geometry-content/cilindros-cones-e-esferas";
import lesson4 from "./geometry-content/circunferencia-e-circulo";
import lesson5 from "./geometry-content/circunferencia-e-conicas";
import lesson6 from "./geometry-content/geometria-analitica";
import lesson7 from "./geometry-content/identidades-e-equacoes";
import lesson8 from "./geometry-content/lei-dos-senos-e-cossenos";
import lesson9 from "./geometry-content/ponto-reta-e-plano";
import lesson10 from "./geometry-content/prismas-e-piramides";
import lesson11 from "./geometry-content/quadrilateros";
import lesson12 from "./geometry-content/razoes-trigonometricas";
import lesson13 from "./geometry-content/relacoes-metricas-e-pitagoras";
import lesson14 from "./geometry-content/semelhanca-e-teorema-de-tales";
import lesson15 from "./geometry-content/triangulos";
import lesson16 from "./geometry-content/vetores";

export const geometryLessons: Record<string, { pages: readonly string[]; credits: string }> = {
  "angulos-e-retas": lesson0,
  "areas-e-perimetros": lesson1,
  "ciclo-trigonometrico": lesson2,
  "cilindros-cones-e-esferas": lesson3,
  "circunferencia-e-circulo": lesson4,
  "circunferencia-e-conicas": lesson5,
  "geometria-analitica": lesson6,
  "identidades-e-equacoes": lesson7,
  "lei-dos-senos-e-cossenos": lesson8,
  "ponto-reta-e-plano": lesson9,
  "prismas-e-piramides": lesson10,
  "quadrilateros": lesson11,
  "razoes-trigonometricas": lesson12,
  "relacoes-metricas-e-pitagoras": lesson13,
  "semelhanca-e-teorema-de-tales": lesson14,
  "triangulos": lesson15,
  "vetores": lesson16,
};
