import type { D1Database } from "./admin-auth";

export type EdgeRepertoryAxisId =
  | "educacao"
  | "ambiental"
  | "geografico"
  | "social"
  | "historico"
  | "saude";

export const EDGE_VALID_AXES = new Set<EdgeRepertoryAxisId>([
  "educacao",
  "ambiental",
  "geografico",
  "social",
  "historico",
  "saude",
]);

export interface CuratedNewsRow {
  url_hash: string;
  title: string;
  summary: string;
  repertory_tip: string;
  axis: string;
  secondary_axes_json: string;
  topics_json: string;
  subjects_json: string;
  source_name: string;
  source_domain: string;
  source_url: string;
  published_at: string;
  published_date: string;
  curated_at: string;
  relevance_score: number;
}

export interface NewsSyncRunRow {
  id: number;
  checked_at: string;
  sources_checked: number;
  candidates_found: number;
  items_added: number;
  status: string;
  error_note: string | null;
}

export interface NormalizedNewsItem {
  id: string;
  title: string;
  summary: string;
  repertoryTip: string;
  axis: EdgeRepertoryAxisId;
  secondaryAxes: EdgeRepertoryAxisId[];
  topics: string[];
  subjects: string[];
  sourceName: string;
  sourceDomain: string;
  sourceUrl: string;
  publishedAt: string;
  publishedDate: string;
  curatedAt: string;
  relevanceScore: number;
}

export interface NormalizedSyncRun {
  id: number;
  checkedAt: string;
  sourcesChecked: number;
  candidatesFound: number;
  itemsAdded: number;
  status: string;
  storageMode?: string;
}

function safeParseStringArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => String(item ?? "").trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function normalizeAxis(raw: string): EdgeRepertoryAxisId {
  const clean = String(raw || "").trim().toLowerCase() as EdgeRepertoryAxisId;
  return EDGE_VALID_AXES.has(clean) ? clean : "social";
}

export function mapNewsRow(row: CuratedNewsRow): NormalizedNewsItem {
  const primary = normalizeAxis(row.axis);
  const secondary = safeParseStringArray(row.secondary_axes_json)
    .map((x) => x.toLowerCase() as EdgeRepertoryAxisId)
    .filter((x) => EDGE_VALID_AXES.has(x) && x !== primary);

  return {
    id: String(row.url_hash),
    title: String(row.title),
    summary: String(row.summary),
    repertoryTip: String(row.repertory_tip),
    axis: primary,
    secondaryAxes: Array.from(new Set(secondary)),
    topics: safeParseStringArray(row.topics_json).slice(0, 5),
    subjects: safeParseStringArray(row.subjects_json).slice(0, 5),
    sourceName: String(row.source_name),
    sourceDomain: String(row.source_domain),
    sourceUrl: String(row.source_url),
    publishedAt: String(row.published_at),
    publishedDate: String(row.published_date),
    curatedAt: String(row.curated_at),
    relevanceScore: Math.min(5, Math.max(1, Number(row.relevance_score) || 4)),
  };
}

export function mapSyncRunRow(row: NewsSyncRunRow): NormalizedSyncRun {
  return {
    id: Number(row.id) || 0,
    checkedAt: String(row.checked_at),
    sourcesChecked: Number(row.sources_checked) || 0,
    candidatesFound: Number(row.candidates_found) || 0,
    itemsAdded: Number(row.items_added) || 0,
    status: String(row.status || "ok"),
    storageMode: "d1",
  };
}

export async function ensureNewsTables(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS curated_news (
        url_hash TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        repertory_tip TEXT NOT NULL,
        axis TEXT NOT NULL,
        secondary_axes_json TEXT NOT NULL DEFAULT '[]',
        topics_json TEXT NOT NULL DEFAULT '[]',
        subjects_json TEXT NOT NULL DEFAULT '[]',
        source_name TEXT NOT NULL,
        source_domain TEXT NOT NULL,
        source_url TEXT NOT NULL,
        published_at TEXT NOT NULL,
        published_date TEXT NOT NULL,
        curated_at TEXT NOT NULL,
        relevance_score INTEGER NOT NULL DEFAULT 4
      )`,
    )
    .run();

  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_curated_news_published ON curated_news (published_at DESC)`,
    )
    .run();

  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_curated_news_axis_published ON curated_news (axis, published_at DESC)`,
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS news_sync_runs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        checked_at TEXT NOT NULL,
        sources_checked INTEGER NOT NULL,
        candidates_found INTEGER NOT NULL,
        items_added INTEGER NOT NULL,
        status TEXT NOT NULL,
        error_note TEXT
      )`,
    )
    .run();
}
