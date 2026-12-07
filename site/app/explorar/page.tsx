import type { Metadata } from "next";

import { ExploreFeed } from "@/components/explore/explore-feed";

export const metadata: Metadata = {
  title: "Explorar — 1 Conceito em 30s",
  description:
    "Feed de estudo passivo com fórmulas em KaTeX, pegadinhas de vestibular, pensadores e repertórios de redação em cartões rápidos.",
  alternates: { canonical: "/explorar/" },
};

export default function ExplorarPage() {
  return <ExploreFeed />;
}
