import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AtualidadesView } from "@/components/news/atualidades-view";

export const metadata: Metadata = {
  title: "Atualidades & Repertório Oficial · ENEM e Vestibulares",
  description:
    "Notícias recentes e verificadas de fontes oficiais (Agência Brasil, IBGE, ONU News, Fiocruz, Senado, Câmara, BBC Brasil e DW Brasil), organizadas por tópicos, datas e eixos de repertório para ENEM e vestibulares.",
  alternates: { canonical: "/atualidades/" },
};

export default function AtualidadesPage(): ReactNode {
  return <AtualidadesView />;
}
