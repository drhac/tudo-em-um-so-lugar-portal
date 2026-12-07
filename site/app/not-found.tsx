import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container-page py-20 md:py-28">
      <div className="mx-auto max-w-[42rem] text-center">
        <Compass
          aria-hidden="true"
          focusable="false"
          size={32}
          strokeWidth={1.5}
          className="mx-auto text-text-muted"
        />
        <h1 className="mt-5 font-display text-display text-text">Página não encontrada</h1>
        <p className="mt-4 text-lead text-text-soft">
          O endereço que você abriu não existe neste painel. Volte e escolha uma matéria.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair transition-[background-color,transform] duration-base ease-standard hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] active:shadow-press"
        >
          <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          Voltar ao painel
        </Link>
      </div>
    </div>
  );
}
