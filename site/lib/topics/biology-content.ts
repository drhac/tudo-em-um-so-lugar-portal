import { geneticsLesson } from "./genetica-content";
import BioquimicaCelular from './biology-content/bioquimica-celular';
import CelulasEOrganelas from './biology-content/celulas-e-organelas';
import DivisaoCelular from './biology-content/divisao-celular';
import DnaESinteseProteica from './biology-content/dna-e-sintese-proteica';
import GeneticaMolecularEBiotecnologia from './biology-content/genetica-molecular-e-biotecnologia';
import MembranaPlasmaticaETransportes from './biology-content/membrana-plasmatica-e-transportes';
import VirusBacteriasEArqueas from './biology-content/virus-bacterias-e-arqueas';
import ProtistasEFungos from './biology-content/protistas-e-fungos';
import BotanicaPlantas from './biology-content/botanica-plantas';
import ZoologiaAnimais from './biology-content/zoologia-animais';
import SistemaDigestorio from './biology-content/sistema-digestorio';
import CirculatorioERespiratorio from './biology-content/circulatorio-e-respiratorio';
import NervosoEEndocrino from './biology-content/nervoso-e-endocrino';
import ImunologiaEVacinas from './biology-content/imunologia-e-vacinas';
import ReproducaoEEmbriologia from './biology-content/reproducao-e-embriologia';
import SistemaUrinarioEExcretor from './biology-content/sistema-urinario-e-excretor';
import EcossistemasECadeiasAlimentares from './biology-content/ecossistemas-e-cadeias-alimentares';
import CiclosBiogeoquimicos from './biology-content/ciclos-biogeoquimicos';
import RelacoesEcologicas from './biology-content/relacoes-ecologicas';
import EvolucaoESelecaoNatural from './biology-content/evolucao-e-selecao-natural';
import OrigemDaVidaEClassificacao from './biology-content/origem-da-vida-e-classificacao';
import SustentabilidadeEImpactos from './biology-content/sustentabilidade-e-impactos';
import DinamicaPopulacoesSucessaoEcologica from './biology-content/dinamica-populacoes-sucessao-ecologica';

export type BiologyLesson = { pages: readonly string[]; credits: string };

export const biologyLessons: Record<string, BiologyLesson> = {
  "genetica-mendeliana": geneticsLesson,
  'bioquimica-celular': BioquimicaCelular,
  'celulas-e-organelas': CelulasEOrganelas,
  'divisao-celular': DivisaoCelular,
  'dna-e-sintese-proteica': DnaESinteseProteica,
  'genetica-molecular-e-biotecnologia': GeneticaMolecularEBiotecnologia,
  'membrana-plasmatica-e-transportes': MembranaPlasmaticaETransportes,
  'virus-bacterias-e-arqueas': VirusBacteriasEArqueas,
  'protistas-e-fungos': ProtistasEFungos,
  'botanica-plantas': BotanicaPlantas,
  'zoologia-animais': ZoologiaAnimais,
  'sistema-digestorio': SistemaDigestorio,
  'circulatorio-e-respiratorio': CirculatorioERespiratorio,
  'nervoso-e-endocrino': NervosoEEndocrino,
  'imunologia-e-vacinas': ImunologiaEVacinas,
  'reproducao-e-embriologia': ReproducaoEEmbriologia,
  'sistema-urinario-e-excretor': SistemaUrinarioEExcretor,
  'ecossistemas-e-cadeias-alimentares': EcossistemasECadeiasAlimentares,
  'ciclos-biogeoquimicos': CiclosBiogeoquimicos,
  'relacoes-ecologicas': RelacoesEcologicas,
  'evolucao-e-selecao-natural': EvolucaoESelecaoNatural,
  'origem-da-vida-e-classificacao': OrigemDaVidaEClassificacao,
  'sustentabilidade-e-impactos': SustentabilidadeEImpactos,
  'dinamica-populacoes-sucessao-ecologica': DinamicaPopulacoesSucessaoEcologica,
};

