import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "Painel Administrativo",
  description: "Área administrativa restrita do portal Tudo em um só lugar.",
  robots: { index: false, follow: false },
};

export default function AdminPage(): ReactNode {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[60vh] items-center justify-center py-16 text-sm text-text-muted">
          Carregando painel administrativo…
        </div>
      }
    >
      <AdminShell />
    </Suspense>
  );
}
