import Link from "next/link";
import { ArrowUp } from "lucide-react";

import { TOTAL_CATALOG_LESSONS } from "@/lib/catalog-index";
import { totalSubjects } from "@/lib/subjects";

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
            <Link
              href="/controle-de-logs/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-medium text-text-muted transition-colors hover:border-line-strong hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              Controle de Logs
            </Link>
            <a
              href="#conteudo"
              aria-label="Voltar ao topo da página"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:border-line-ui hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              Topo <ArrowUp size={13} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
