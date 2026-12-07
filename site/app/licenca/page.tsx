import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookMarked,
  BookOpenCheck,
  CheckCircle2,
  Copyright,
  FileText,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Licença e Direitos Autorais — Gabriel Ruiz",
  description:
    "Termos de autoria, direitos autorais (© 2026 Gabriel Ruiz) e licença de uso educacional de boa-fé do caderno virtual Tudo em um só lugar.",
  alternates: { canonical: "/licenca/" },
  robots: { index: true, follow: true },
};

export default function LicencaPage(): ReactNode {
  return (
    <div className="relative isolate overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden"
      >
        <div className="bg-grid-subtle absolute inset-0 opacity-65" />
        <div className="mx-auto h-64 w-[38rem] -translate-y-24 rounded-full bg-outros/15 blur-[110px]" />
      </div>

      <div className="container-page pb-16 pt-8 md:pt-12">
        <nav aria-label="Você está aqui">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
            <li>
              <Link
                href="/"
                className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                Painel
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-text-soft">
              Licença e Direitos Autorais
            </li>
          </ol>
        </nav>

        <header className="mt-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-outros/45 bg-outros/12 px-3 py-1 text-xs font-semibold text-text">
            <Scale size={13} aria-hidden="true" className="text-outros" />
            Direitos Autorais · Licença Dual Oficial
          </div>

          <h1 className="mt-4 font-display text-display text-text">
            Autoria, Copyright e Uso de Boa-Fé
          </h1>
          <p className="mt-3 text-lead text-text-soft">
            O projeto <strong className="font-semibold text-text">Tudo em um só lugar</strong> foi
            idealizado e criado por <strong className="font-semibold text-text">Gabriel Ruiz</strong>{" "}
            com a intenção de construir um caderno virtual com conteúdos profundos, organizados e
            acessíveis para quem deseja estudar de verdade.
          </p>
        </header>

        {/* Bloco de Titularidade */}
        <section
          aria-labelledby="titularidade-titulo"
          className="mt-8 rounded-2xl border border-line-strong bg-surface p-6 shadow-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Copyright size={18} aria-hidden="true" className="text-outros" />
              <h2 id="titularidade-titulo" className="font-display text-xl font-semibold text-text">
                1. Titularidade e Proteção Legal
              </h2>
            </div>
            <span className="rounded-full border border-line-ui bg-surface-2 px-3 py-1 text-xs font-semibold text-text">
              © 2026 Gabriel Ruiz
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-text-soft">
            Todos os direitos patrimoniais e morais sobre a concepção, arquitetura, código-fonte,
            identidade visual, componentes interativos, animações e curadoria editorial deste portal
            pertencem exclusivamente a <strong className="text-text">Gabriel Ruiz</strong>, com
            proteção automática garantida pela{" "}
            <strong className="text-text">Lei Brasileira de Direitos Autorais (Lei nº 9.610/1998)</strong>,
            pela <strong className="text-text">Lei de Software (Lei nº 9.609/1998)</strong> e pela{" "}
            <strong className="text-text">Convenção de Berna</strong> (válida em mais de 180 países).
          </p>
        </section>

        {/* Comparativo: Permitido de Boa-Fé vs Protegido */}
        <section
          aria-label="O que é permitido e o que é protegido"
          className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          <div className="rounded-2xl border border-naturezas/40 bg-surface p-6 shadow-card">
            <div className="flex items-center gap-2">
              <BookOpenCheck size={18} aria-hidden="true" className="text-naturezas" />
              <h2 className="font-display text-lg font-semibold text-text">
                O que você PODE fazer (uso livre de boa-fé)
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-text-soft">
              Você está totalmente livre para aproveitar o conteúdo deste caderno virtual para aprender:
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-text-soft">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-naturezas" />
                <span>Estudar, ler, revisar e usar os laboratórios interativos gratuitamente.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-naturezas" />
                <span>Preparar-se para provas escolares, ENEM, vestibulares, concursos e estudos pessoais.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-naturezas" />
                <span>Fazer resumos, grifos e flashcards pessoais e compartilhar links das aulas com colegas ou professores.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-naturezas" />
                <span>Citar trechos em trabalhos acadêmicos mantendo o crédito a Gabriel Ruiz e o link do portal.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-danger/45 bg-surface p-6 shadow-card">
            <div className="flex items-center gap-2">
              <ShieldAlert size={18} aria-hidden="true" className="text-danger" />
              <h2 className="font-display text-lg font-semibold text-text">
                O que NÃO é permitido sem autorização
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-text-soft">
              Para proteger a integridade do projeto e o trabalho autoral de Gabriel Ruiz, é vedado:
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-text-soft">
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-danger" />
                <span>Vender, comercializar, monetizar ou empacotar o site ou os textos em cursos/apostilas pagas.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-danger" />
                <span>Clonar, copiar ou republicar o código-fonte, o design, as animações 3D/SVG ou a marca como projeto próprio.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-danger" />
                <span>Remover, ocultar ou alterar os créditos de autoria e os avisos de copyright de Gabriel Ruiz.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-danger" />
                <span>Realizar cópia automatizada em massa (scraping) para redistribuição ou exploração comercial.</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Estrutura da Licença Dual */}
        <section
          aria-labelledby="licenca-dual-titulo"
          className="mt-6 rounded-2xl border border-line-strong bg-surface p-6 shadow-card"
        >
          <div className="flex items-center gap-2">
            <BookMarked size={18} aria-hidden="true" className="text-exatas" />
            <h2 id="licenca-dual-titulo" className="font-display text-xl font-semibold text-text">
              2. Estrutura da Licença Dual
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface-2/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-outros">
                Código-Fonte, Design &amp; Plataforma
              </p>
              <p className="mt-1.5 font-display text-base font-semibold text-text">
                Proprietário — Todos os Direitos Reservados
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-text-soft">
                Copyright © 2026 Gabriel Ruiz (All Rights Reserved). Qualquer reprodução,
                fork comercial ou redistribuição da plataforma exige autorização expressa por
                escrito do titular.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface-2/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-naturezas">
                Conteúdo Didático &amp; Caderno de Estudos
              </p>
              <p className="mt-1.5 font-display text-base font-semibold text-text">
                Uso Educacional de Boa-Fé · CC BY-NC-ND 4.0
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-text-soft">
                Creative Commons Atribuição-NãoComercial-SemDerivações 4.0 Internacional: acesso e
                estudo livres sem custo, preservando a atribuição a Gabriel Ruiz e vedando uso
                comercial ou republicação derivada.
              </p>
            </div>
          </div>
        </section>

        {/* Como Citar */}
        <section
          aria-labelledby="como-citar-titulo"
          className="mt-6 rounded-2xl border border-line bg-surface/85 p-6 shadow-card"
        >
          <div className="flex items-center gap-2">
            <FileText size={17} aria-hidden="true" className="text-humanas" />
            <h2 id="como-citar-titulo" className="text-sm font-semibold text-text">
              3. Como citar este caderno virtual em seus estudos
            </h2>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-deep p-4 font-mono text-xs leading-relaxed text-text-soft">
{`RUIZ, Gabriel. Tudo em um só lugar — Caderno Virtual de Estudos. 2026.
Disponível em: https://tudo-em-um-so-lugar.pages.dev/.`}
          </pre>
        </section>

        <div className="mt-10 border-t border-line pt-8">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-md border border-line-ui bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Voltar ao painel de estudos
          </Link>
        </div>
      </div>
    </div>
  );
}
