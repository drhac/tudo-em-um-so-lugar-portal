import type { Metadata } from "next";

import { buildSubjectMetadata, SubjectTopicsPage } from "@/components/topics/subject-page";
import { subjectRouteParams } from "@/lib/topics";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return subjectRouteParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ area: string; materia: string }>;
}): Promise<Metadata> {
  const { materia } = await params;
  return buildSubjectMetadata(materia);
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ area: string; materia: string }>;
}) {
  const { materia } = await params;
  return <SubjectTopicsPage slug={materia} />;
}
