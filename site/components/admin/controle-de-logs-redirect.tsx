"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Lock, Shield } from "lucide-react";

export function ControleDeLogsRedirect() {
  useEffect(() => {
    window.location.replace("/admin/?tab=logs");
  }, []);

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-line-strong bg-surface p-7 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-outros/40 bg-outros/10 text-outros">
          <Lock size={20} aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-text">Acesso Restrito</h1>
        <p className="mt-2 text-sm text-text-soft">
          O Controle de Logs foi movido para o Painel Administrativo. Redirecionando…
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/admin/?tab=logs"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-outros/50 bg-outros/15 px-4 text-sm font-medium text-[#FDE68A] transition-colors hover:bg-outros/25 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <Shield size={15} aria-hidden="true" />
            Ir para o Painel Administrativo
          </Link>
        </div>
      </div>
    </div>
  );
}
