import lesson0 from "./math-content/analise-combinatoria";
import lesson1 from "./math-content/binomio-de-newton";
import lesson2 from "./math-content/conceito-de-funcao";
import lesson3 from "./math-content/conjuntos-e-intervalos";
import lesson4 from "./math-content/conjuntos-numericos";
import lesson5 from "./math-content/funcao-afim";
import lesson6 from "./math-content/funcao-exponencial";
import lesson7 from "./math-content/funcao-modular";
import lesson8 from "./math-content/funcao-quadratica";
import lesson9 from "./math-content/logaritmos";
import lesson10 from "./math-content/matrizes-e-determinantes";
import lesson11 from "./math-content/numeros-complexos";
import lesson12 from "./math-content/polinomios-e-equacoes";
import lesson13 from "./math-content/porcentagem-e-proporcao";
import lesson14 from "./math-content/progressoes-aritmeticas";
import lesson15 from "./math-content/progressoes-geometricas";
import lesson16 from "./math-content/sistemas-lineares";

export const mathLessons: Record<string, { pages: readonly string[]; credits: string }> = {
  "analise-combinatoria": lesson0,
  "binomio-de-newton": lesson1,
  "conceito-de-funcao": lesson2,
  "conjuntos-e-intervalos": lesson3,
  "conjuntos-numericos": lesson4,
  "funcao-afim": lesson5,
  "funcao-exponencial": lesson6,
  "funcao-modular": lesson7,
  "funcao-quadratica": lesson8,
  "logaritmos": lesson9,
  "matrizes-e-determinantes": lesson10,
  "numeros-complexos": lesson11,
  "polinomios-e-equacoes": lesson12,
  "porcentagem-e-proporcao": lesson13,
  "progressoes-aritmeticas": lesson14,
  "progressoes-geometricas": lesson15,
  "sistemas-lineares": lesson16,
};
