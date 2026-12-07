"use client";

import { SearchX } from "lucide-react";

type EmptyStateProps = {
  onClear: () => void;
};

export function EmptyState({ onClear }: EmptyStateProps) {
  return (
    <div className="container-page pb-[var(--section-gap)]">
      <div className="rounded-xl border border-dashed border-line-strong bg-surface/60 p-8 text-center">
        <SearchX
          aria-hidden="true"
          focusable="false"
          size={24}
          strokeWidth={1.5}
          className="mx-auto text-text-muted"
        />
        <p className="mt-3 text-body text-text-soft">
          Nada por aqui com esse termo. Tente outro nome ou limpe o filtro.
        </p>
        <button
          type="button"
          onClick={onClear}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-md border border-line-ui bg-transparent px-4 text-sm text-text transition-[background-color,transform] duration-base ease-standard hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
        >
          Limpar busca
        </button>
        <button
          type="button"
          onClick={onClear}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm text-text-soft transition-[background-color,transform,color] duration-base ease-standard hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] sm:ml-2"
        >
          Ver todas as matérias
        </button>
      </div>
    </div>
  );
}
