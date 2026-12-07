import type { Metadata } from "next";

import { AreaPage, buildAreaMetadata } from "@/components/stub/area-page";

export const metadata: Metadata = buildAreaMetadata("exatas");

export default function ExatasPage() {
  return <AreaPage areaId="exatas" />;
}
