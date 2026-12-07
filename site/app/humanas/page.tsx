import type { Metadata } from "next";

import { AreaPage, buildAreaMetadata } from "@/components/stub/area-page";

export const metadata: Metadata = buildAreaMetadata("humanas");

export default function HumanasPage() {
  return <AreaPage areaId="humanas" />;
}
