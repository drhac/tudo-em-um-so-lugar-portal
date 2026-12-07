import identidadeEValores from "./life-project-content/identidade-e-valores";
import habilidadesEInteresses from "./life-project-content/habilidades-e-interesses";
import habitosERotinaDeEstudo from "./life-project-content/habitos-e-rotina-de-estudo";
import inteligenciaEmocional from "./life-project-content/inteligencia-emocional";
import mundoDoTrabalho from "./life-project-content/mundo-do-trabalho";
import carreirasEProfissoes from "./life-project-content/carreiras-e-profissoes";
import ensinoSuperiorECursosTecnicos from "./life-project-content/ensino-superior-e-cursos-tecnicos";
import enemEVestibulares from "./life-project-content/enem-e-vestibulares";
import empreendedorismoERenda from "./life-project-content/empreendedorismo-e-renda";
import cidadaniaEParticipacao from "./life-project-content/cidadania-e-participacao";
import financasPessoais from "./life-project-content/financas-pessoais";
import metasEPlanoDeAcao from "./life-project-content/metas-e-plano-de-acao";
import saudeMentalEBemEstar from "./life-project-content/saude-mental-e-bem-estar";

export type LifeProjectLesson = { pages: readonly string[]; credits: string };

export const lifeProjectLessons: Record<string, LifeProjectLesson> = {
  "identidade-e-valores": identidadeEValores,
  "habilidades-e-interesses": habilidadesEInteresses,
  "habitos-e-rotina-de-estudo": habitosERotinaDeEstudo,
  "inteligencia-emocional": inteligenciaEmocional,
  "mundo-do-trabalho": mundoDoTrabalho,
  "carreiras-e-profissoes": carreirasEProfissoes,
  "ensino-superior-e-cursos-tecnicos": ensinoSuperiorECursosTecnicos,
  "enem-e-vestibulares": enemEVestibulares,
  "empreendedorismo-e-renda": empreendedorismoERenda,
  "cidadania-e-participacao": cidadaniaEParticipacao,
  "financas-pessoais": financasPessoais,
  "metas-e-plano-de-acao": metasEPlanoDeAcao,
  "saude-mental-e-bem-estar": saudeMentalEBemEstar,
};

export function getLifeProjectLesson(slug: string): LifeProjectLesson | undefined {
  return lifeProjectLessons[slug];
}
