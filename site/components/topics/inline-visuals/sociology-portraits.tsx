"use client";

import { useState, type ReactNode } from "react";
import { BookOpen, Landmark } from "lucide-react";

export type SociologistId =
  | "comte"
  | "durkheim"
  | "marx"
  | "engels"
  | "weber"
  | "bourdieu"
  | "foucault"
  | "bauman"
  | "freyre"
  | "buarque"
  | "florestan"
  | "darcy"
  | "levistrauss";

interface SociologistProfile {
  name: string;
  initials: string;
  lifespan: string;
  country: string;
  imageUrl: string;
  summary: string;
  concepts: readonly string[];
  flagshipWork: string;
}

const SOCIOLOGISTS: Record<SociologistId, SociologistProfile> = {
  comte: {
    name: "Auguste Comte",
    initials: "AC",
    lifespan: "1798–1857",
    country: "França",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Auguste_Comte.jpg/330px-Auguste_Comte.jpg",
    summary:
      "Fundador do positivismo e criador do termo “sociologia”, defendeu o estudo científico da sociedade para conciliar estabilidade social e progresso.",
    concepts: [
      "Positivismo",
      "Lei dos Três Estados",
      "Ordem e Progresso",
      "Física Social",
    ],
    flagshipWork: "Curso de Filosofia Positiva",
  },
  durkheim: {
    name: "Émile Durkheim",
    initials: "ED",
    lifespan: "1858–1917",
    country: "França",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/%C3%89mile_Durkheim.jpg/330px-%C3%89mile_Durkheim.jpg",
    summary:
      "Consolidou a sociologia como ciência autônoma ao definir o fato social — exterior, coercitivo e geral — e investigar os vínculos de coesão social.",
    concepts: [
      "Fato Social",
      "Coerção Social",
      "Anomia",
      "Solidariedade Mecânica e Orgânica",
    ],
    flagshipWork: "As Regras do Método Sociológico · O Suicídio",
  },
  marx: {
    name: "Karl Marx",
    initials: "KM",
    lifespan: "1818–1883",
    country: "Alemanha",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Karl_Marx_by_John_Jabez_Edwin_Mayall_1875_-_Restored.png/330px-Karl_Marx_by_John_Jabez_Edwin_Mayall_1875_-_Restored.png",
    summary:
      "Analisou o capitalismo a partir das relações materiais de produção, explicando a história pelo conflito de classes, pela exploração do trabalho e pela ideologia.",
    concepts: [
      "Materialismo Histórico",
      "Luta de Classes",
      "Mais-Valia",
      "Alienação e Ideologia",
    ],
    flagshipWork: "O Capital · Manifesto Comunista",
  },
  engels: {
    name: "Friedrich Engels",
    initials: "FE",
    lifespan: "1820–1895",
    country: "Alemanha",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Friedrich_Engels_portrait_%28cropped%29.jpg/330px-Friedrich_Engels_portrait_%28cropped%29.jpg",
    summary:
      "Pesquisador da vida fabril na Revolução Industrial e coautor do materialismo histórico-dialético, combinou observação empírica do operariado à crítica do capital.",
    concepts: [
      "Materialismo Dialético",
      "Condição Operária",
      "Coautor com Marx",
    ],
    flagshipWork: "A Situação da Classe Trabalhadora na Inglaterra",
  },
  weber: {
    name: "Max Weber",
    initials: "MW",
    lifespan: "1864–1920",
    country: "Alemanha",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Max_Weber%2C_1918.jpg/330px-Max_Weber%2C_1918.jpg",
    summary:
      "Estruturou a sociologia compreensiva ao interpretar o sentido das ações sociais, os tipos de dominação legítima e a racionalização burocrática moderna.",
    concepts: [
      "Ação Social",
      "Tipo Ideal",
      "Dominação Legítima",
      "Burocracia e Desencantamento",
    ],
    flagshipWork: "A Ética Protestante e o Espírito do Capitalismo",
  },
  bourdieu: {
    name: "Pierre Bourdieu",
    initials: "PB",
    lifespan: "1930–2002",
    country: "França",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Pierre_Bourdieu_%281%29.jpg/330px-Pierre_Bourdieu_%281%29.jpg",
    summary:
      "Demonstrou como escola, cultura e linguagem reproduzem desigualdades de classe de forma naturalizada por meio do habitus e das disputas simbólicas.",
    concepts: [
      "Habitus",
      "Campo",
      "Capital Cultural e Simbólico",
      "Violência Simbólica",
    ],
    flagshipWork: "A Distinção",
  },
  foucault: {
    name: "Michel Foucault",
    initials: "MF",
    lifespan: "1926–1984",
    country: "França",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/c/ca/Photo_of_Michel_Foucault_on_1970_dustjacket_of_The_Order_of_Things.jpg",
    summary:
      "Investigou como o poder circula em redes capilares — prisões, escolas e hospitais — articulando saberes, vigilância disciplinar e governo da vida.",
    concepts: [
      "Microfísica do Poder",
      "Sociedade Disciplinar",
      "Panóptico",
      "Biopolítica",
    ],
    flagshipWork: "Vigiar e Punir",
  },
  bauman: {
    name: "Zygmunt Bauman",
    initials: "ZB",
    lifespan: "1925–2017",
    country: "Polônia / Reino Unido",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Zigmunt_Bauman_na_20_Forumi_vydavciv%28Cropped%29.jpg/330px-Zigmunt_Bauman_na_20_Forumi_vydavciv%28Cropped%29.jpg",
    summary:
      "Interpretou a fluidez da contemporaneidade, na qual vínculos afetivos, carreiras e identidades se tornam instáveis diante da lógica acelerada do consumo.",
    concepts: [
      "Modernidade Líquida",
      "Laços Frágeis",
      "Sociedade de Consumo",
    ],
    flagshipWork: "Modernidade Líquida",
  },
  freyre: {
    name: "Gilberto Freyre",
    initials: "GF",
    lifespan: "1900–1987",
    country: "Brasil",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/8/85/Gilberto_Freyre1.jpg",
    summary:
      "Destacou as contribuições indígenas e africanas na formação cultural brasileira, abrindo o debate clássico sobre patriarcalismo, miscigenação e relações raciais.",
    concepts: [
      "Patriarcalismo",
      "Miscigenação",
      "Debate sobre Democracia Racial",
    ],
    flagshipWork: "Casa-Grande & Senzala",
  },
  buarque: {
    name: "Sérgio Buarque de Holanda",
    initials: "SB",
    lifespan: "1902–1982",
    country: "Brasil",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/S%C3%A9rgio_Buarque_de_Holanda_%281957%29.tif/lossy-page1-330px-S%C3%A9rgio_Buarque_de_Holanda_%281957%29.tif.jpg",
    summary:
      "Examinou a herança ibérica na formação do Brasil, mostrando como o personalismo e a confusão entre público e privado estruturam o patrimonialismo.",
    concepts: ["Homem Cordial", "Patrimonialismo", "Herança Ibérica"],
    flagshipWork: "Raízes do Brasil",
  },
  florestan: {
    name: "Florestan Fernandes",
    initials: "FF",
    lifespan: "1920–1995",
    country: "Brasil",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/7/78/Florestan_Fernandes_%28cropped%29.jpg",
    summary:
      "Principal nome da sociologia crítica brasileira, desmontou o mito da democracia racial ao evidenciar a exclusão estrutural da população negra no pós-abolição.",
    concepts: [
      "Crítica ao Mito da Democracia Racial",
      "Capitalismo Dependente",
    ],
    flagshipWork: "A Integração do Negro na Sociedade de Classes",
  },
  darcy: {
    name: "Darcy Ribeiro",
    initials: "DR",
    lifespan: "1922–1997",
    country: "Brasil",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Discurso_de_Darcy_Ribeiro_na_aprova%C3%A7%C3%A3o_da_Lei_de_Diretrizes_e_Bases_da_educa%C3%A7%C3%A3o_em_1996.png/330px-Discurso_de_Darcy_Ribeiro_na_aprova%C3%A7%C3%A3o_da_Lei_de_Diretrizes_e_Bases_da_educa%C3%A7%C3%A3o_em_1996.png",
    summary:
      "Antropólogo e defensor da escola pública em tempo integral, interpretou o Brasil como um “povo novo” nascido do encontro conflituoso de três matrizes culturais.",
    concepts: ["Matrizes Culturais", "Povo Novo", "Educação Pública"],
    flagshipWork: "O Povo Brasileiro",
  },
  levistrauss: {
    name: "Claude Lévi-Strauss",
    initials: "CL",
    lifespan: "1908–2009",
    country: "França",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Levi-strauss_260_%28cropped2%29.jpg/330px-Levi-strauss_260_%28cropped2%29.jpg",
    summary:
      "Fundador da antropologia estrutural, combateu o etnocentrismo ao demonstrar que todas as culturas operam com igual rigor simbólico e lógico.",
    concepts: [
      "Antropologia Estrutural",
      "Relativismo Cultural",
      "Crítica ao Etnocentrismo",
    ],
    flagshipWork: "Tristes Trópicos · Raça e História",
  },
};

export function SociologistPortraitInlineVisual({
  authorId,
  className = "",
}: {
  authorId: SociologistId;
  className?: string;
}): ReactNode {
  const profile = SOCIOLOGISTS[authorId];
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showFallback = failedUrl === profile.imageUrl;

  return (
    <figure
      aria-label={`Retrato e síntese intelectual de ${profile.name}`}
      className={`my-5 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 ${className}`.trim()}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-humanas/35 bg-surface-2 shadow-hair sm:h-32 sm:w-28">
          {showFallback ? (
            <div
              role="img"
              aria-label={`Monograma arquivístico de ${profile.name}`}
              className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.28),rgba(23,27,36,0.95)_75%)] p-2 text-center"
            >
              <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-humanas/30 px-1.5">
                <span className="font-display text-2xl font-semibold tracking-tight text-[#C4B5FD]">
                  {profile.initials}
                </span>
                <span className="mt-1 font-mono text-[10px] tabular-nums text-text-muted">
                  {profile.lifespan}
                </span>
              </div>
            </div>
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.imageUrl}
                alt={`Retrato histórico de ${profile.name} (${profile.lifespan})`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailedUrl(profile.imageUrl)}
                className="h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
              />
            </>
          )}
        </div>

        <figcaption className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-humanas/35 bg-humanas/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#C4B5FD]">
              <Landmark size={11} aria-hidden="true" className="text-humanas" />
              Pensador em foco · Sociologia
            </span>
            <span className="font-mono text-[11px] tabular-nums text-text-muted">
              {profile.lifespan} · {profile.country}
            </span>
          </div>

          <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-text sm:text-xl">
            {profile.name}
          </h3>

          <p className="mt-1.5 text-sm leading-relaxed text-text-soft">
            {profile.summary}
          </p>

          <ul
            aria-label={`Conceitos centrais de ${profile.name}`}
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {profile.concepts.map((concept) => (
              <li
                key={concept}
                className="rounded-md border border-humanas/25 bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-[#C4B5FD]"
              >
                {concept}
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line/80 pt-2.5 text-xs">
            <p className="inline-flex items-center gap-1.5 text-text-soft">
              <BookOpen
                size={12}
                aria-hidden="true"
                className="shrink-0 text-humanas"
              />
              <span className="text-text-muted">Obra de referência:</span>{" "}
              <cite className="font-medium italic text-text">
                {profile.flagshipWork}
              </cite>
            </p>
            <span className="text-[11px] text-text-muted">
              Retrato: Wikimedia Commons
            </span>
          </div>
        </figcaption>
      </div>
    </figure>
  );
}
