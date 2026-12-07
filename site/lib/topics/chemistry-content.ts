import lesson0 from "./chemistry-content/cinetica-quimica";
import lesson1 from "./chemistry-content/eletroquimica";
import lesson2 from "./chemistry-content/equilibrio-quimico";
import lesson3 from "./chemistry-content/estequiometria";
import lesson4 from "./chemistry-content/estrutura-atomica";
import lesson5 from "./chemistry-content/funcoes-inorganicas";
import lesson6 from "./chemistry-content/funcoes-organicas";
import lesson7 from "./chemistry-content/isomeria";
import lesson8 from "./chemistry-content/ligacoes-quimicas";
import lesson9 from "./chemistry-content/materia-e-separacao-de-misturas";
import lesson10 from "./chemistry-content/polimeros-e-bioquimica";
import lesson11 from "./chemistry-content/quimica-ambiental";
import lesson12 from "./chemistry-content/quimica-do-carbono";
import lesson13 from "./chemistry-content/reacoes-organicas";
import lesson14 from "./chemistry-content/reacoes-quimicas";
import lesson15 from "./chemistry-content/solucoes-e-concentracao";
import lesson16 from "./chemistry-content/tabela-periodica";
import lesson17 from "./chemistry-content/termoquimica";

export const chemistryLessons: Record<string, { pages: readonly string[]; credits: string }> = {
  "cinetica-quimica": lesson0,
  "eletroquimica": lesson1,
  "equilibrio-quimico": lesson2,
  "estequiometria": lesson3,
  "estrutura-atomica": lesson4,
  "funcoes-inorganicas": lesson5,
  "funcoes-organicas": lesson6,
  "isomeria": lesson7,
  "ligacoes-quimicas": lesson8,
  "materia-e-separacao-de-misturas": lesson9,
  "polimeros-e-bioquimica": lesson10,
  "quimica-ambiental": lesson11,
  "quimica-do-carbono": lesson12,
  "reacoes-organicas": lesson13,
  "reacoes-quimicas": lesson14,
  "solucoes-e-concentracao": lesson15,
  "tabela-periodica": lesson16,
  "termoquimica": lesson17,
};
