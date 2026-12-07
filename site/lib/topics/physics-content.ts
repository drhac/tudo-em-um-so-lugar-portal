import Cinematica from "./physics-content/cinematica";
import LeisDeNewton from "./physics-content/leis-de-newton";
import TrabalhoEEnergia from "./physics-content/trabalho-e-energia";
import ImpulsoEQuantidadeDeMovimento from "./physics-content/impulso-e-quantidade-de-movimento";
import Gravitacao from "./physics-content/gravitacao";
import EstaticaEHidrostatica from "./physics-content/estatica-e-hidrostatica";
import TermometriaECalor from "./physics-content/termometria-e-calor";
import GasesETermodinamica from "./physics-content/gases-e-termodinamica";
import Ondulatoria from "./physics-content/ondulatoria";
import OpticaGeometrica from "./physics-content/optica-geometrica";
import FenomenosLuminosos from "./physics-content/fenomenos-luminosos";
import Eletrostatica from "./physics-content/eletrostatica";
import CircuitosEletricos from "./physics-content/circuitos-eletricos";
import Magnetismo from "./physics-content/magnetismo";
import InducaoEOndasEletromagneticas from "./physics-content/inducao-e-ondas-eletromagneticas";
import FisicaModernaERadioatividade from "./physics-content/fisica-moderna-e-radioatividade";

export type PhysicsLesson = { pages: readonly string[]; credits: string };

export const physicsLessons: Record<string, PhysicsLesson> = {
  "cinematica": Cinematica,
  "leis-de-newton": LeisDeNewton,
  "trabalho-e-energia": TrabalhoEEnergia,
  "impulso-e-quantidade-de-movimento": ImpulsoEQuantidadeDeMovimento,
  "gravitacao": Gravitacao,
  "estatica-e-hidrostatica": EstaticaEHidrostatica,
  "termometria-e-calor": TermometriaECalor,
  "gases-e-termodinamica": GasesETermodinamica,
  "ondulatoria": Ondulatoria,
  "optica-geometrica": OpticaGeometrica,
  "fenomenos-luminosos": FenomenosLuminosos,
  "eletrostatica": Eletrostatica,
  "circuitos-eletricos": CircuitosEletricos,
  "magnetismo": Magnetismo,
  "inducao-e-ondas-eletromagneticas": InducaoEOndasEletromagneticas,
  "fisica-moderna-e-radioatividade": FisicaModernaERadioatividade,
};
