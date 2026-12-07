import Lesson0 from "./geography-content/agricultura-e-agronegocio";
import Lesson1 from "./geography-content/america-latina";
import Lesson2 from "./geography-content/biomas-e-dominios";
import Lesson3 from "./geography-content/cartografia";
import Lesson4 from "./geography-content/climatologia";
import Lesson5 from "./geography-content/demografia";
import Lesson6 from "./geography-content/formacao-territorial-do-brasil";
import Lesson7 from "./geography-content/geomorfologia-e-relevo";
import Lesson8 from "./geography-content/geopolitica-e-conflitos";
import Lesson9 from "./geography-content/globalizacao-e-comercio";
import Lesson10 from "./geography-content/hidrografia";
import Lesson11 from "./geography-content/industria-e-energia";
import Lesson12 from "./geography-content/migracoes";
import Lesson13 from "./geography-content/questoes-ambientais";
import Lesson14 from "./geography-content/regioes-brasileiras";
import Lesson15 from "./geography-content/solos-e-degradacao";
import Lesson16 from "./geography-content/urbanizacao";

export const geographyLessons: Record<string, { pages: readonly string[]; credits: string }> = {
  "agricultura-e-agronegocio": Lesson0,
  "america-latina": Lesson1,
  "biomas-e-dominios": Lesson2,
  "cartografia": Lesson3,
  "climatologia": Lesson4,
  "demografia": Lesson5,
  "formacao-territorial-do-brasil": Lesson6,
  "geomorfologia-e-relevo": Lesson7,
  "geopolitica-e-conflitos": Lesson8,
  "globalizacao-e-comercio": Lesson9,
  "hidrografia": Lesson10,
  "industria-e-energia": Lesson11,
  "migracoes": Lesson12,
  "questoes-ambientais": Lesson13,
  "regioes-brasileiras": Lesson14,
  "solos-e-degradacao": Lesson15,
  "urbanizacao": Lesson16,
};
