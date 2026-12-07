"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Palette } from "lucide-react";

export type LiterarySchoolId =
  | "barroco"
  | "arcadismo"
  | "romantismo"
  | "realismo"
  | "modernismo";

interface SchoolCard {
  id: LiterarySchoolId;
  name: string;
  period: string;
  context: string;
  traits: readonly string[];
  authors: string;
  imageUrl?: string;
  imageCaption?: string;
  palette: [string, string];
}

const SCHOOLS: readonly SchoolCard[] = [
  {
    id: "barroco",
    name: "Barroco (Seiscentismo)",
    period: "1601–1768",
    context: "Contrarreforma católica, economia açucareira na Bahia e dualismo corpo × alma.",
    traits: ["Antíteses e paradoxos", "Cultismo (jogo de palavras)", "Conceptismo (jogo de ideias)", "Claro-escuro e efemeridade"],
    authors: "Gregório de Matos · Pe. Antônio Vieira · Aleijadinho",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Caravaggio_%E2%80%94_The_Calling_of_Saint_Matthew.jpg/330px-Caravaggio_%E2%80%94_The_Calling_of_Saint_Matthew.jpg",
    imageCaption: "Caravaggio — O Chamado de São Mateus (claro-escuro barroco)",
    palette: ["#F59E0B", "#78350F"],
  },
  {
    id: "arcadismo",
    name: "Arcadismo (Neoclassicismo)",
    period: "1768–1836",
    context: "Ciclo do Ouro em Minas Gerais, Iluminismo e Inconfidência Mineira.",
    traits: ["Fugere urbem (vida simples no campo)", "Carpe diem e aurea mediocritas", "Equilíbrio e clareza clássica", "Pseudônimos pastoris"],
    authors: "Cláudio Manuel da Costa · Tomás Antônio Gonzaga · Basílio da Gama",
    palette: ["#10B981", "#065F46"],
  },
  {
    id: "romantismo",
    name: "Romantismo",
    period: "1836–1881",
    context: "Independência do Brasil, construção da identidade nacional e ascensão burguesa.",
    traits: ["1ª Geração: Nacionalista e Indianista", "2ª Geração: Ultrarromântica (mal do século)", "3ª Geração: Condoreira e Abolicionista", "Subjetivismo e idealização"],
    authors: "Gonçalves Dias · Álvares de Azevedo · Castro Alves · José de Alencar",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/La_Libert%C3%A9_guidant_le_peuple_-_Eug%C3%A8ne_Delacroix_-_Mus%C3%A9e_du_Louvre_Peintures_RF_129_-_apr%C3%A8s_restauration_2024.jpg/330px-La_Libert%C3%A9_guidant_le_peuple_-_Eug%C3%A8ne_Delacroix_-_Mus%C3%A9e_du_Louvre_Peintures_RF_129_-_apr%C3%A8s_restauration_2024.jpg",
    imageCaption: "Eugène Delacroix — A Liberdade Guiando o Povo (heroísmo romântico)",
    palette: ["#8B5CF6", "#4C1D95"],
  },
  {
    id: "realismo",
    name: "Realismo & Naturalismo",
    period: "1881–1893",
    context: "Cientificismo (Darwin, positivismo), abolição da escravidão e crise da Monarquia.",
    traits: ["Crítica à hipocrisia burguesa", "Análise psicológica profunda (Realismo)", "Determinismo biológico e social (Naturalismo)", "Linguagem objetiva e irônica"],
    authors: "Machado de Assis · Aluísio Azevedo · Raul Pompeia",
    palette: ["#0EA5E9", "#075985"],
  },
  {
    id: "modernismo",
    name: "Modernismo Brasileiro",
    period: "1922–1960",
    context: "Semana de Arte Moderna de 1922, industrialização, vanguardas europeias e redemocratização.",
    traits: ["1ª Fase (1922): Ruptura, verso livre e antropofagia", "2ª Fase (1930): Romance regionalista e crítica social", "3ª Fase (1945): Rigor formal e experimentalismo", "Oralidade brasileira"],
    authors: "Mário de Andrade · Oswald de Andrade · Drummond · Graciliano Ramos · Clarice Lispector · Guimarães Rosa",
    palette: ["#F59E0B", "#059669"],
  },
];

export function LiterarySchoolsInlineVisual({
  initialSchool = "barroco",
  className = "",
}: {
  initialSchool?: LiterarySchoolId;
  className?: string;
}): ReactNode {
  const [selectedId, setSelectedId] = useState<LiterarySchoolId>(initialSchool);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const reduceMotion = useReducedMotion();
  const currentIdx = Math.max(0, SCHOOLS.findIndex((s) => s.id === selectedId));
  const current = SCHOOLS[currentIdx] ?? SCHOOLS[0];

  return (
    <section
      aria-label="Comparador visual de Escolas Literárias e Artes"
      className={`lab-dark-surface overflow-hidden rounded-2xl border border-[#F59E0B]/35 bg-[#0A0E17] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FDE68A]">
          <Palette size={11} aria-hidden="true" />
          Literatura &amp; Artes · Linha do Tempo Comparativa
        </span>
        <span className="font-mono text-[11px] font-semibold text-[#FDE68A]">{current.period}</span>
      </div>

      {/* Trilha cronológica progressiva */}
      <div className="mt-3">
        <div className="relative mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#8B5CF6] to-[#10B981] transition-[width] duration-300 ease-out"
            style={{ width: `${((currentIdx + 1) / SCHOOLS.length) * 100}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SCHOOLS.map((s) => {
            const active = selectedId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors active:scale-[0.97] ${
                  active
                    ? "border-[#F59E0B] bg-[#F59E0B]/22 text-[#FDE68A]"
                    : "border-[#262B36] bg-[#141925] text-[#A7AFBF] hover:border-white/25 hover:text-[#F2F4F8]"
                }`}
              >
                {s.name.split(" (")[0]}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.id}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={reduceMotion ? { duration: 0.08 } : { duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[0.9fr_1.35fr] sm:items-center"
        >
          <div className="overflow-hidden rounded-xl border border-[#262B36] bg-[#141822]">
            {current.imageUrl && !imgErrors[current.id] ? (
              <figure>
                <img
                  src={current.imageUrl}
                  alt={current.imageCaption ?? current.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((prev) => ({ ...prev, [current.id]: true }))}
                  className="h-44 w-full object-cover"
                />
                {current.imageCaption ? (
                  <figcaption className="px-2.5 py-1.5 text-[10px] text-[#94A3B8]">
                    {current.imageCaption}
                  </figcaption>
                ) : null}
              </figure>
            ) : (
              <div
                className="flex h-44 flex-col items-center justify-center p-4 text-center"
                style={{
                  background: `linear-gradient(135deg, ${current.palette[0]}38 0%, ${current.palette[1]}52 100%)`,
                }}
              >
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#FDE68A]">
                  {current.period}
                </span>
                <p className="mt-1.5 font-display text-xl font-semibold text-[#F2F4F8]">
                  {current.name}
                </p>
                <span className="mt-2.5 h-0.5 w-16 rounded-full bg-[#F59E0B]/80" />
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F2F4F8]">
                {current.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#A7AFBF]">
                <strong className="text-[#F2F4F8]">Contexto:</strong> {current.context}
              </p>
            </div>
            <ul className="grid grid-cols-1 gap-1.5 text-xs text-[#E0E7FF]">
              {current.traits.map((t) => (
                <li
                  key={t}
                  className="rounded-lg border border-[#262B36] bg-[#141822] px-2.5 py-1.5"
                >
                  • {t}
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-[#A7AFBF]">
              <strong className="text-[#FDE68A]">Nomes centrais:</strong> {current.authors}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
