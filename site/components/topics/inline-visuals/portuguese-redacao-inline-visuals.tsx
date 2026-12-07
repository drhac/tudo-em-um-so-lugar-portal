"use client";

import { useState, type ReactNode } from "react";
import { CheckCircle2, FileText, PenTool } from "lucide-react";

type EssayPartId = "intro" | "d1" | "d2" | "conclusao";

const ESSAY_PARTS: Record<
  EssayPartId,
  {
    title: string;
    lines: string;
    role: string;
    example: ReadonlyArray<{ label: string; color: string; text: string }>;
    checklist: readonly string[];
  }
> = {
  intro: {
    title: "1. Introdução (Contexto + Tese)",
    lines: "6 a 7 linhas",
    role: "Apresenta o tema com repertório produtivo e antecipa os dois argumentos (D1 e D2).",
    example: [
      {
        label: "Repertório",
        color: "#8B5CF6",
        text: "Na Constituição Federal de 1988, assegura-se a todos os cidadãos o direito pleno à educação e à dignidade.",
      },
      {
        label: "Problematização",
        color: "#0EA5E9",
        text: "Entretanto, na realidade brasileira contemporânea, esse preceito enfrenta graves entraves práticos.",
      },
      {
        label: "Tese (Causa 1 + Causa 2)",
        color: "#F59E0B",
        text: "Sob essa ótica, urge analisar tanto a negligência estatal quanto o silenciamento midiático que perpetuam o problema.",
      },
    ],
    checklist: ["Retoma todas as palavras-chave do tema", "Apresenta tese explícita com 2 eixos", "Repertório legitimado e pertinente"],
  },
  d1: {
    title: "2. Desenvolvimento 1 (Eixo 1)",
    lines: "7 a 8 linhas",
    role: "Aprofunda a primeira causa anunciada na tese com tópico frasal, fundamentação e fechamento crítico.",
    example: [
      {
        label: "Conectivo + Tópico Frasal",
        color: "#10B981",
        text: "Em primeira análise, destaca-se a insuficiência de políticas públicas preventivas como motor do impasse.",
      },
      {
        label: "Fundamentação",
        color: "#8B5CF6",
        text: "Segundo o sociólogo Zygmunt Bauman, instituições frágeis ampliam a vulnerabilidade na modernidade líquida.",
      },
      {
        label: "Análise Crítica",
        color: "#0EA5E9",
        text: "Logo, sem investimento contínuo e fiscalização territorial, a garantia legal permanece restrita ao papel.",
      },
    ],
    checklist: ["Conectivo interparágrafo (Em primeira análise)", "Repertório articulado ao argumento", "Fechamento retomando a tese"],
  },
  d2: {
    title: "3. Desenvolvimento 2 (Eixo 2)",
    lines: "7 a 8 linhas",
    role: "Desenvolve o segundo fator do problema evitando repetição de ideias do D1.",
    example: [
      {
        label: "Conectivo Aditivo",
        color: "#10B981",
        text: "Ademais, a baixa visibilidade do debate social naturaliza desigualdades históricas.",
      },
      {
        label: "Repertório / Dado",
        color: "#8B5CF6",
        text: "Nesse viés, a filósofa Hannah Arendt alerta que a ausência de reflexão coletiva banaliza injustiças cotidianas.",
      },
      {
        label: "Consequência",
        color: "#0EA5E9",
        text: "Assim, a omissão informacional dificulta a mobilização cívica necessária para reverter o cenário.",
      },
    ],
    checklist: ["Progressão temática real (sem repetir D1)", "Operadores argumentativos variados", "Vocabulário preciso em norma culta"],
  },
  conclusao: {
    title: "4. Conclusão (5 Elementos da Proposta)",
    lines: "6 a 7 linhas",
    role: "No ENEM, a Competência 5 exige 5 elementos explícitos respeitando os Direitos Humanos.",
    example: [
      { label: "Conectivo", color: "#10B981", text: "Portanto, medidas integradas são indispensáveis." },
      { label: "Agente", color: "#8B5CF6", text: "Cabe ao Ministério da Educação, em parceria com secretarias estaduais," },
      { label: "Ação", color: "#0EA5E9", text: "implementar oficinas permanentes de letramento crítico nas escolas públicas," },
      { label: "Meio/Modo", color: "#F59E0B", text: "por intermédio de verbas vinculadas e capacitação docente semestral," },
      { label: "Detalhamento + Finalidade", color: "#F87171", text: "com acompanhamento de conselhos escolares, a fim de efetivar o preceito constitucional." },
    ],
    checklist: ["Agente (quem)", "Ação (o quê)", "Meio/Modo (como)", "Finalidade (para quê)", "Detalhamento de 1 elemento"],
  },
};

export function EssayAnatomyInlineVisual({
  initialPart = "intro",
  className = "",
}: {
  initialPart?: EssayPartId;
  className?: string;
}): ReactNode {
  const [part, setPart] = useState<EssayPartId>(initialPart);
  const current = ESSAY_PARTS[part];

  return (
    <section
      aria-label="Anatomia interativa da Redação Nota 1000"
      className={`overflow-hidden rounded-2xl border border-[#F59E0B]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FDE68A]">
          <PenTool size={11} aria-hidden="true" />
          Redação · Anatomia Interativa (ENEM / Vestibulares)
        </span>
        <span className="font-mono text-[11px] text-[#A7AFBF]">{current.lines}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(
          [
            { id: "intro", label: "1. Introdução" },
            { id: "d1", label: "2. Desenv. 1" },
            { id: "d2", label: "3. Desenv. 2" },
            { id: "conclusao", label: "4. Conclusão (5 elem.)" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPart(item.id)}
            aria-pressed={part === item.id}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              part === item.id
                ? "border-[#F59E0B] bg-[#F59E0B]/20 text-[#FDE68A]"
                : "border-[#262B36] bg-[#171B24] text-[#A7AFBF] hover:text-[#F2F4F8]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <h3 className="font-display text-base font-semibold text-[#F2F4F8]">{current.title}</h3>
          <p className="mt-0.5 text-xs text-[#A7AFBF]">{current.role}</p>
        </div>

        <div className="space-y-2 rounded-xl border border-[#262B36] bg-[#141822] p-3.5">
          {current.example.map((seg) => (
            <div
              key={seg.label}
              className="rounded-lg border border-[#262B36] bg-[#0B0D12]/80 px-3 py-2"
              style={{ borderLeft: `3px solid ${seg.color}` }}
            >
              <span
                className="inline-block text-[10px] font-bold uppercase tracking-[0.07em]"
                style={{ color: seg.color }}
              >
                {seg.label}
              </span>
              <p className="mt-0.5 text-xs leading-relaxed text-[#E0E7FF]">{seg.text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {current.checklist.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/35 bg-[#10B981]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#A7F3D0]"
            >
              <CheckCircle2 size={11} aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export type GrammarVisualTab = "crase" | "funcoes" | "oracoes";

export function GrammarVisualInlineVisual({
  initialTab = "crase",
  className = "",
}: {
  initialTab?: GrammarVisualTab;
  className?: string;
}): ReactNode {
  const [tab, setTab] = useState<GrammarVisualTab>(initialTab);

  return (
    <section
      aria-label="Mapa visual de Língua Portuguesa"
      className={`overflow-hidden rounded-2xl border border-[#F59E0B]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FDE68A]">
          <FileText size={11} aria-hidden="true" />
          Português · Árvore Visual de Decisão
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(
          [
            { id: "crase", label: "Crase (à)" },
            { id: "funcoes", label: "Funções da Linguagem" },
            { id: "oracoes", label: "Coordenação × Subordinação" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-pressed={tab === item.id}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              tab === item.id
                ? "border-[#F59E0B] bg-[#F59E0B]/20 text-[#FDE68A]"
                : "border-[#262B36] bg-[#171B24] text-[#A7AFBF] hover:text-[#F2F4F8]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "crase" ? (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#10B981]/35 bg-[#141822] p-3">
            <p className="text-xs font-bold text-[#A7F3D0]">Obrigatória (a + a = à)</p>
            <ul className="mt-2 space-y-1 text-[11px] text-[#A7AFBF]">
              <li>• Substantivo feminino definido: <em>Fui à escola</em> (troca por <strong>ao</strong>)</li>
              <li>• Horas exatas: <em>Chegou às 14h</em></li>
              <li>• Locuções femininas: <em>à noite, à medida que, às vezes</em></li>
            </ul>
          </div>
          <div className="rounded-xl border border-[#F59E0B]/35 bg-[#141822] p-3">
            <p className="text-xs font-bold text-[#FDE68A]">Facultativa (3 casos)</p>
            <ul className="mt-2 space-y-1 text-[11px] text-[#A7AFBF]">
              <li>• Pronome possessivo feminino singular: <em>à/a minha mãe</em></li>
              <li>• Nome próprio feminino: <em>à/a Maria</em></li>
              <li>• Após a preposição <strong>até</strong>: <em>até à/a praça</em></li>
            </ul>
          </div>
          <div className="rounded-xl border border-[#F87171]/35 bg-[#141822] p-3">
            <p className="text-xs font-bold text-[#FCA5A5]">Proibida (NUNCA usar)</p>
            <ul className="mt-2 space-y-1 text-[11px] text-[#A7AFBF]">
              <li>• Antes de verbo: <em>começou a estudar</em></li>
              <li>• Antes de palavra masculina: <em>andou a pé</em></li>
              <li>• <em>a</em> singular + plural: <em>refiro-me a pessoas</em></li>
            </ul>
          </div>
        </div>
      ) : tab === "funcoes" ? (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {[
            { fn: "Referencial", foco: "Contexto / Assunto", ex: "Notícias, textos científicos", c: "#38BDF8" },
            { fn: "Emotiva", foco: "Emissor (1ª pessoa)", ex: "Diários, poemas líricos", c: "#A78BFA" },
            { fn: "Conativa / Apelativa", foco: "Receptor (imperativo)", ex: "Propagandas, campanhas", c: "#F59E0B" },
            { fn: "Fática", foco: "Canal de comunicação", ex: "“Alô?”, “Entendeu?”", c: "#34D399" },
            { fn: "Metalinguística", foco: "Próprio Código", ex: "Dicionário, poema sobre poesia", c: "#F87171" },
            { fn: "Poética", foco: "Forma da Mensagem", ex: "Ritmo, metáforas, rimas", c: "#E0E7FF" },
          ].map((item) => (
            <div
              key={item.fn}
              className="rounded-xl border border-[#262B36] bg-[#141822] p-2.5"
              style={{ borderTop: `2px solid ${item.c}` }}
            >
              <p className="text-xs font-bold text-[#F2F4F8]">{item.fn}</p>
              <p className="mt-0.5 text-[11px] font-medium" style={{ color: item.c }}>
                Foco: {item.foco}
              </p>
              <p className="mt-1 text-[10px] text-[#A7AFBF]">{item.ex}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-xl border border-[#0EA5E9]/35 bg-[#141822] p-3.5">
            <p className="text-xs font-bold text-[#BAE6FD]">Orações Coordenadas (Independentes)</p>
            <p className="mt-1 text-[11px] text-[#A7AFBF]">
              Cada oração tem sentido sintático completo; ligam-se por conjunções:
            </p>
            <p className="mt-2 text-[11px] text-[#E0E7FF]">
              <strong>Aditivas</strong> (e, nem) · <strong>Adversativas</strong> (mas, porém) ·{" "}
              <strong>Alternativas</strong> (ou) · <strong>Conclusivas</strong> (logo, portanto) ·{" "}
              <strong>Explicativas</strong> (pois, porque).
            </p>
          </div>
          <div className="rounded-xl border border-[#8B5CF6]/35 bg-[#141822] p-3.5">
            <p className="text-xs font-bold text-[#C4B5FD]">Orações Subordinadas (Dependentes)</p>
            <p className="mt-1 text-[11px] text-[#A7AFBF]">
              Exercem função sintática dentro da oração principal:
            </p>
            <p className="mt-2 text-[11px] text-[#E0E7FF]">
              <strong>Substantivas</strong> (sujeito, objeto — <em>que/se</em>) ·{" "}
              <strong>Adjetivas</strong> (restritiva sem vírgula × explicativa com vírgula) ·{" "}
              <strong>Adverbiais</strong> (causa, concessão <em>embora</em>, condição <em>se</em>, finalidade).
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
