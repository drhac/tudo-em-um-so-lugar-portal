import Link from "next/link";
import { ArrowUp, ArrowUpRight, BookMarked, Scale } from "lucide-react";

import { TOTAL_CATALOG_LESSONS } from "@/lib/catalog-index";
import { totalSubjects } from "@/lib/subjects";
import { OmegaMatrixEmblem } from "./omega-matrix-emblem";

const footerAreas = [
  { href: "/humanas/", label: "Humanas", dot: "bg-humanas" },
  { href: "/exatas/", label: "Exatas", dot: "bg-exatas" },
  { href: "/naturezas/", label: "Naturezas", dot: "bg-naturezas" },
  { href: "/outros/", label: "Outros", dot: "bg-outros" },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-deep">
      <div
        aria-hidden="true"
        className="h-px bg-gradient-to-r from-transparent via-humanas/45 to-transparent"
      />
      <div className="container-page py-10">
        {/* Linha superior: marca + atalhos de áreas */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="font-display text-base font-semibold text-text">
              Tudo em um <em className="font-normal italic text-focus">só</em> lugar
            </p>
            <p className="mt-1 text-sm text-text-muted">
              {totalSubjects} matérias · {TOTAL_CATALOG_LESSONS} aulas aprofundadas · 8 calculadoras financeiras.
            </p>
          </div>

          <nav aria-label="Áreas de estudo no rodapé" className="flex flex-wrap items-center gap-2">
            {footerAreas.map((area) => (
              <Link
                key={area.href}
                href={area.href}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-xs font-medium text-text-soft transition-colors hover:border-line-strong hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${area.dot}`} />
                {area.label}
              </Link>
            ))}
            <a
              href="#conteudo"
              aria-label="Voltar ao topo da página"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:border-line-ui hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              Topo <ArrowUp size={13} aria-hidden="true" />
            </a>
          </nav>
        </div>

        {/* Espaço dedicado ao criador: Ômega StudyS + Gabriel Ruiz + Copyright */}
        <section
          aria-label="Sobre o criador e direitos autorais"
          className="relative mt-8 overflow-hidden rounded-2xl border border-line-strong bg-surface/75 p-5 shadow-card sm:p-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-outros/60 to-transparent"
          />

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
            {/* Bloco esquerdo: Símbolo Ômega 360° amarelo + Ômega StudyS + Feito por Gabriel Ruiz */}
            <div className="flex shrink-0 flex-col items-start border-b border-line/80 pb-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
              <div className="flex items-center gap-3.5">
                <OmegaMatrixEmblem />
                <div>
                  <p className="font-display text-xl font-semibold leading-tight tracking-tight text-text">
                    Ômega{" "}
                    <span className="text-outros">StudyS</span>
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
                    Caderno Virtual
                  </p>
                </div>
              </div>
              <p className="mt-2.5 flex items-center gap-2 text-xs font-medium text-text-soft">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-outros shadow-[0_0_8px_rgba(250,204,21,0.75)]"
                />
                Feito por <strong className="font-semibold text-text">Gabriel Ruiz</strong>
              </p>
            </div>

            {/* Bloco central: Autoria & Propósito + Boa-fé */}
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-outros/40 bg-outros/12 px-2.5 py-0.5 text-[11px] font-semibold text-text">
                <BookMarked size={12} aria-hidden="true" className="text-outros" />
                Autoria &amp; Propósito
              </div>

              <p className="mt-2.5 font-display text-[15px] leading-relaxed text-text sm:text-base">
                Projeto idealizado e criado por{" "}
                <strong className="font-semibold text-text underline decoration-outros/60 decoration-2 underline-offset-4">
                  Gabriel Ruiz
                </strong>
                , com a intenção de criar um caderno virtual com conteúdos profundos, organizados e acessíveis em um só lugar.
              </p>

              <p className="mt-2 text-xs leading-relaxed text-text-soft sm:text-[13px]">
                Sinta-se livre para estudar, revisar, consultar e utilizar os conteúdos deste portal de boa-fé para o seu aprendizado pessoal e acadêmico.
              </p>
            </div>

            {/* Bloco direito: Copyright e Licença */}
            <div className="flex shrink-0 flex-col items-start gap-2.5 border-t border-line/80 pt-4 lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
                <Scale size={13} aria-hidden="true" className="text-focus" />
                <span>© 2026 Gabriel Ruiz · Todos os direitos reservados</span>
              </div>

              <p className="text-[11px] leading-relaxed text-text-muted lg:text-right">
                Código, design e marca protegidos (Lei nº 9.610/1998).
                <br />
                Uso educacional de boa-fé sob licença{" "}
                <span className="font-medium text-text-soft">CC BY-NC-ND 4.0</span>.
              </p>

              <Link
                href="/licenca/"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-ui bg-surface-2 px-3.5 text-xs font-medium text-text transition-colors hover:border-outros/55 hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
              >
                Licença e Direitos Autorais
                <ArrowUpRight size={13} aria-hidden="true" className="text-outros" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
}
