import type { MetadataRoute } from "next";

import { areas, allSubjects } from "@/lib/subjects";
import { allHistoryTopics } from "@/lib/historia";
import { subjectTopicPaths } from "@/lib/topics";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...new Set([
      "",
      "atualidades/",
      "explorar/",
      "revisao/",
      "licenca/",
      ...areas.map((area) => `${area.id}/`),
      ...allSubjects.flatMap((subject) => (subject.href ? [subject.href.replace(/^\//, "")] : [])),
      ...allHistoryTopics.map((topic) => `humanas/historia/${topic.slug}/`),
      ...subjectTopicPaths(),
    ]),
  ];

  return paths.map((path) => ({
    url: `${SITE_URL}/${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
