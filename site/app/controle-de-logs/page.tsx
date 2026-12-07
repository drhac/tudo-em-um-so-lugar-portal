import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ControleDeLogsRedirect } from "@/components/admin/controle-de-logs-redirect";

export const metadata: Metadata = {
  title: "Acesso Restrito",
  description: "Área administrativa restrita.",
  robots: { index: false, follow: false },
};

export default function ControleDeLogsPage(): ReactNode {
  return <ControleDeLogsRedirect />;
}
