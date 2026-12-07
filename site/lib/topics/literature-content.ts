import lesson0 from "./literature-content/analise-literaria-e-figuras-de-linguagem";
import lesson1 from "./literature-content/barroco-e-arcadismo";
import lesson2 from "./literature-content/classicismo-e-camoes";
import lesson3 from "./literature-content/literatura-afro-brasileira-e-indigena";
import lesson4 from "./literature-content/literatura-contemporanea";
import lesson5 from "./literature-content/literatura-no-enem";
import lesson6 from "./literature-content/modernismo-primeira-fase";
import lesson7 from "./literature-content/modernismo-segunda-e-terceira-fases";
import lesson8 from "./literature-content/parnasianismo-e-simbolismo";
import lesson9 from "./literature-content/poesia-marginal-e-concretismo";
import lesson10 from "./literature-content/poesia-romantica";
import lesson11 from "./literature-content/pre-modernismo";
import lesson12 from "./literature-content/realismo-e-naturalismo";
import lesson13 from "./literature-content/romantismo-brasileiro";
import lesson14 from "./literature-content/trovadorismo-e-humanismo";

export const literatureLessons: Record<string, { pages: readonly string[]; credits: string }> = {
  "analise-literaria-e-figuras-de-linguagem": lesson0,
  "barroco-e-arcadismo": lesson1,
  "classicismo-e-camoes": lesson2,
  "literatura-afro-brasileira-e-indigena": lesson3,
  "literatura-contemporanea": lesson4,
  "literatura-no-enem": lesson5,
  "modernismo-primeira-fase": lesson6,
  "modernismo-segunda-e-terceira-fases": lesson7,
  "parnasianismo-e-simbolismo": lesson8,
  "poesia-marginal-e-concretismo": lesson9,
  "poesia-romantica": lesson10,
  "pre-modernismo": lesson11,
  "realismo-e-naturalismo": lesson12,
  "romantismo-brasileiro": lesson13,
  "trovadorismo-e-humanismo": lesson14,
};
