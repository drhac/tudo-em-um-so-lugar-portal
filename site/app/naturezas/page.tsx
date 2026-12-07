import type { Metadata } from "next";

import { AreaPage, buildAreaMetadata } from "@/components/stub/area-page";

export const metadata: Metadata = buildAreaMetadata("naturezas");

export default function NaturezasPage() {
  return <AreaPage areaId="naturezas" />;
}
