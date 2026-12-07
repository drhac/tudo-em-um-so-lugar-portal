import type { Metadata } from "next";

import { AreaPage, buildAreaMetadata } from "@/components/stub/area-page";

export const metadata: Metadata = buildAreaMetadata("outros");

export default function OutrosPage() {
  return <AreaPage areaId="outros" />;
}
