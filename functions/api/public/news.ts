import {
  BASE_SECURITY_HEADERS,
  getNewsCuratorConfig,
  type AdminEnv,
  type PagesEventContext,
} from "../../../edge-lib/admin-auth";
import {
  EDGE_VALID_AXES,
  ensureNewsTables,
  mapNewsRow,
  mapSyncRunRow,
  type CuratedNewsRow,
  type EdgeRepertoryAxisId,
  type NewsSyncRunRow,
  type NormalizedNewsItem,
  type NormalizedSyncRun,
} from "../../../edge-lib/news-db";

type StaticFeedPayload = {
  items?: NormalizedNewsItem[];
  syncRuns?: NormalizedSyncRun[];
  updatedAt?: string | null;
};

function normalizeSearch(raw: string): string {
  return String(raw || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getBrtDateKey(date: Date): string {
  // America/Sao_Paulo is UTC-3 (no DST since 2019)
  const brt = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  return brt.toISOString().slice(0, 10);
}

function emptyAxisCounts(): Record<EdgeRepertoryAxisId, number> {
  return {
    educacao: 0,
    ambiental: 0,
    geografico: 0,
    social: 0,
    historico: 0,
    saude: 0,
  };
}

export async function onRequestGet(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=120, s-maxage=120",
    ...BASE_SECURITY_HEADERS,
  };

  const url = new URL(context.request.url);
  const axisParam = (url.searchParams.get("axis") || "todos").trim().toLowerCase();
  const topicParam = normalizeSearch(url.searchParams.get("topic") || "");
  const sourceParam = normalizeSearch(url.searchParams.get("source") || "");
  const periodParam = (url.searchParams.get("period") || "todas").trim().toLowerCase();
  const dateParam = (url.searchParams.get("date") || "").trim();
  const qParam = normalizeSearch(url.searchParams.get("q") || "");
  const rawLimit = Number(url.searchParams.get("limit") || 60);
  const limit = Number.isFinite(rawLimit) ? Math.min(3500, Math.max(1, Math.floor(rawLimit))) : 60;

  let allItems: NormalizedNewsItem[] = [];
  let syncRuns: NormalizedSyncRun[] = [];
  let storageSource: "d1" | "static_fallback" = "d1";

  // 1. Primary source: Cloudflare D1
  if (context.env.ADMIN_DB) {
    try {
      await ensureNewsTables(context.env.ADMIN_DB);
      const newsRes = await context.env.ADMIN_DB.prepare(
        `SELECT url_hash, title, summary, repertory_tip, axis, secondary_axes_json,
                topics_json, subjects_json, source_name, source_domain, source_url,
                published_at, published_date, curated_at, relevance_score
         FROM curated_news
         ORDER BY published_at DESC
         LIMIT 3500`,
      ).all<CuratedNewsRow>();

      const runsRes = await context.env.ADMIN_DB.prepare(
        `SELECT id, checked_at, sources_checked, candidates_found, items_added, status, error_note
         FROM news_sync_runs
         ORDER BY id DESC
         LIMIT 10`,
      ).all<NewsSyncRunRow>();

      allItems = (newsRes.results || []).map(mapNewsRow);
      syncRuns = (runsRes.results || []).map(mapSyncRunRow);
    } catch {
      allItems = [];
      syncRuns = [];
    }
  }

  // 2. Transparent automatic fallback to static feed asset when D1 has 0 rows
  if (allItems.length === 0) {
    try {
      const staticRes = await fetch(`${url.origin}/data/atualidades-feed.json`, {
        headers: { Accept: "application/json" },
      });
      if (staticRes.ok) {
        const staticJson = (await staticRes.json()) as StaticFeedPayload;
        if (Array.isArray(staticJson.items) && staticJson.items.length > 0) {
          allItems = staticJson.items;
          storageSource = "static_fallback";
        }
        if (Array.isArray(staticJson.syncRuns) && staticJson.syncRuns.length > 0 && syncRuns.length === 0) {
          syncRuns = staticJson.syncRuns.slice(0, 10);
        }
      }
    } catch {
      // keep empty array gracefully
    }
  }

  // Sort newest first deterministically
  allItems.sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""));

  // Compute facets across the full catalog
  const axisCounts = emptyAxisCounts();
  const topicCounter = new Map<string, { label: string; count: number }>();
  const sourceCounter = new Map<string, number>();
  const datesSet = new Set<string>();

  for (const item of allItems) {
    if (EDGE_VALID_AXES.has(item.axis)) {
      axisCounts[item.axis] += 1;
    }
    for (const sec of item.secondaryAxes || []) {
      if (EDGE_VALID_AXES.has(sec) && sec !== item.axis) {
        axisCounts[sec] += 1;
      }
    }
    for (const rawTopic of item.topics || []) {
      const clean = String(rawTopic).trim();
      if (!clean) continue;
      const key = normalizeSearch(clean);
      const prev = topicCounter.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        topicCounter.set(key, { label: clean, count: 1 });
      }
    }
    if (item.sourceName) {
      sourceCounter.set(item.sourceName, (sourceCounter.get(item.sourceName) || 0) + 1);
    }
    if (item.publishedDate) {
      datesSet.add(item.publishedDate);
    }
  }

  const topTopics = Array.from(topicCounter.values())
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "pt-BR"))
    .slice(0, 24)
    .map((entry) => ({ topic: entry.label, count: entry.count }));

  const sources = Array.from(sourceCounter.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"))
    .map(([name, count]) => ({ name, count }));

  const availableDates = Array.from(datesSet).sort((a, b) => b.localeCompare(a)).slice(0, 90);

  // Apply active filters
  const now = new Date();
  const todayBrt = getBrtDateKey(now);
  const cutoff7d = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const cutoff30d = now.getTime() - 30 * 24 * 60 * 60 * 1000;

  const filtered = allItems.filter((item) => {
    if (axisParam !== "todos" && EDGE_VALID_AXES.has(axisParam as EdgeRepertoryAxisId)) {
      const target = axisParam as EdgeRepertoryAxisId;
      if (item.axis !== target && !(item.secondaryAxes || []).includes(target)) {
        return false;
      }
    }

    if (topicParam) {
      const matchesTopic = (item.topics || []).some((t) => normalizeSearch(t) === topicParam);
      if (!matchesTopic) return false;
    }

    if (sourceParam && normalizeSearch(item.sourceName) !== sourceParam) {
      return false;
    }

    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      if (item.publishedDate !== dateParam) return false;
    } else if (periodParam === "hoje") {
      if (item.publishedDate !== todayBrt) return false;
    } else if (periodParam === "7d") {
      const ts = Date.parse(item.publishedAt);
      if (Number.isFinite(ts) && ts < cutoff7d) return false;
    } else if (periodParam === "30d") {
      const ts = Date.parse(item.publishedAt);
      if (Number.isFinite(ts) && ts < cutoff30d) return false;
    }

    if (qParam) {
      const haystack = normalizeSearch(
        [
          item.title,
          item.summary,
          item.repertoryTip,
          item.sourceName,
          ...(item.topics || []),
          ...(item.subjects || []),
        ].join(" "),
      );
      if (!haystack.includes(qParam)) return false;
    }

    return true;
  });

  const curatorConfig = await getNewsCuratorConfig(context.env);

  return new Response(
    JSON.stringify({
      items: filtered.slice(0, limit),
      total: filtered.length,
      totalCatalog: allItems.length,
      axisCounts,
      topTopics,
      sources,
      availableDates,
      lastSync: syncRuns[0] || null,
      syncRuns,
      intervalMinutes: curatorConfig.intervalMinutes,
      curatorConfig,
      storageSource,
    }),
    { status: 200, headers },
  );
}
