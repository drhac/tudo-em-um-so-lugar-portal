import leituraDaProposta from "./redacao-content/leitura-da-proposta";
import teseEArgumentacao from "./redacao-content/tese-e-argumentacao";
import introducao from "./redacao-content/introducao";
import desenvolvimento from "./redacao-content/desenvolvimento";
import conclusaoEPropostaDeIntervencao from "./redacao-content/conclusao-e-proposta-de-intervencao";
import repertorioSociocultural from "./redacao-content/repertorio-sociocultural";
import coesaoEProgressao from "./redacao-content/coesao-e-progressao";
import normaCultaNaRedacao from "./redacao-content/norma-culta-na-redacao";
import conectivos from "./redacao-content/conectivos";
import citacaoEParafrase from "./redacao-content/citacao-e-parafrase";
import competenciasDoEnem from "./redacao-content/competencias-do-enem";
import redacoesNota1000 from "./redacao-content/redacoes-nota-1000";
import treinoCronometrado from "./redacao-content/treino-cronometrado";
import revisaoEAutocorrecao from "./redacao-content/revisao-e-autocorrecao";
import bancoDeRepertorios from "./redacao-content/banco-de-repertorios";
import redacaoUem from "./redacao-content/redacao-uem";
import redacaoUel from "./redacao-content/redacao-uel";
import redacaoUfpr from "./redacao-content/redacao-ufpr";
import redacaoUnioeste from "./redacao-content/redacao-unioeste";

export type RedacaoLesson = { pages: readonly string[]; credits: string };

export const redacaoLessons: Record<string, RedacaoLesson> = {
  "leitura-da-proposta": leituraDaProposta,
  "tese-e-argumentacao": teseEArgumentacao,
  introducao,
  desenvolvimento,
  "conclusao-e-proposta-de-intervencao": conclusaoEPropostaDeIntervencao,
  "repertorio-sociocultural": repertorioSociocultural,
  "banco-de-repertorios": bancoDeRepertorios,
  "coesao-e-progressao": coesaoEProgressao,
  "norma-culta-na-redacao": normaCultaNaRedacao,
  conectivos,
  "citacao-e-parafrase": citacaoEParafrase,
  "competencias-do-enem": competenciasDoEnem,
  "redacoes-nota-1000": redacoesNota1000,
  "treino-cronometrado": treinoCronometrado,
  "revisao-e-autocorrecao": revisaoEAutocorrecao,
  "redacao-uem": redacaoUem,
  "redacao-uel": redacaoUel,
  "redacao-ufpr": redacaoUfpr,
  "redacao-unioeste": redacaoUnioeste,
};

export function getRedacaoLesson(slug: string): RedacaoLesson | undefined {
  return redacaoLessons[slug];
}
