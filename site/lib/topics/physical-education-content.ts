import corpoEMovimento from "./physical-education-content/corpo-e-movimento";
import capacidadesFisicas from "./physical-education-content/capacidades-fisicas";
import fisiologiaDoExercicio from "./physical-education-content/fisiologia-do-exercicio";
import saudeEQualidadeDeVida from "./physical-education-content/saude-e-qualidade-de-vida";
import primeirosSocorrosEPrevencao from "./physical-education-content/primeiros-socorros-e-prevencao";
import esportesColetivos from "./physical-education-content/esportes-coletivos";
import esportesIndividuais from "./physical-education-content/esportes-individuais";
import lutasEArtesMarciais from "./physical-education-content/lutas-e-artes-marciais";
import ginasticas from "./physical-education-content/ginasticas";
import dancasEAtividadesRitmicas from "./physical-education-content/dancas-e-atividades-ritmicas";
import jogosEBrincadeiras from "./physical-education-content/jogos-e-brincadeiras";
import esporteEMidia from "./physical-education-content/esporte-e-midia";
import inclusaoEAdaptacao from "./physical-education-content/inclusao-e-adaptacao";
import corpoGeneroEIdentidade from "./physical-education-content/corpo-genero-e-identidade";

export type PhysicalEducationLesson = { pages: readonly string[]; credits: string };

export const physicalEducationLessons: Record<string, PhysicalEducationLesson> = {
  "corpo-e-movimento": corpoEMovimento,
  "capacidades-fisicas": capacidadesFisicas,
  "fisiologia-do-exercicio": fisiologiaDoExercicio,
  "saude-e-qualidade-de-vida": saudeEQualidadeDeVida,
  "primeiros-socorros-e-prevencao": primeirosSocorrosEPrevencao,
  "esportes-coletivos": esportesColetivos,
  "esportes-individuais": esportesIndividuais,
  "lutas-e-artes-marciais": lutasEArtesMarciais,
  ginasticas,
  "dancas-e-atividades-ritmicas": dancasEAtividadesRitmicas,
  "jogos-e-brincadeiras": jogosEBrincadeiras,
  "esporte-e-midia": esporteEMidia,
  "inclusao-e-adaptacao": inclusaoEAdaptacao,
  "corpo-genero-e-identidade": corpoGeneroEIdentidade,
};

export function getPhysicalEducationLesson(slug: string): PhysicalEducationLesson | undefined {
  return physicalEducationLessons[slug];
}
