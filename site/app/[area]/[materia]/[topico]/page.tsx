import type { Metadata } from "next";

import { buildTopicMetadata, TopicPage } from "@/components/topics/topic-page";
import { topicRouteParams } from "@/lib/topics";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return topicRouteParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ area: string; materia: string; topico: string }>;
}): Promise<Metadata> {
  const { materia, topico } = await params;
  return buildTopicMetadata(materia, topico);
}

export default async function TopicRoutePage({
  params,
}: {
  params: Promise<{ area: string; materia: string; topico: string }>;
}) {
  const { materia, topico } = await params;
  return <TopicPage slug={materia} topico={topico} />;
}
