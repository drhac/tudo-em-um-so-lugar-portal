import type { CurriculumAuditStatus, LogEntry } from "@/components/topics/controle-de-logs-view";

export type AdminTabId = "overview" | "logs" | "data" | "security";

export type LogsPayload = {
  schedule: string;
  excludedSubjects: string[];
  totalQueueTarget: number;
  lastRunAt: string | null;
  entries: LogEntry[];
};

export type PortalManifest = {
  builtAt: string;
  totalHtmlPages: number;
  totalStaticFiles: number;
  outSizeMb: number;
  flashcardsDecksCount: number;
  flashcardsTotalCards: number;
  automation: {
    schedule: string;
    lastRunAt: string | null;
    totalQueueTarget: number;
    totalLogEntries: number;
    phase1Count: number;
    phase2Count: number;
    phase3ACount: number;
    phase3BCount: number;
  };
  curriculumSummary: CurriculumAuditStatus["summary"] | null;
};

export type GithubWorkflowRun = {
  id: number;
  runNumber: number;
  name: string;
  status: string;
  conclusion: string | null;
  event: string;
  displayTitle: string;
  createdAt: string;
  updatedAt: string;
  htmlUrl: string;
};

export type AdminSessionItem = {
  id: string;
  label: string;
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  isCurrent: boolean;
};

export type AuditLogItem = {
  id: number;
  ts: string;
  level: "info" | "warn" | "error" | string;
  event: string;
  ip: string;
  details_json: string;
};

export type SecurityPayload = {
  logs: AuditLogItem[];
  activeSessions: number;
  sessions: AdminSessionItem[];
  lockedClients: number;
  migrations: Array<{ version: string; applied_at: string }>;
  policy: {
    mfaRequired: boolean;
    authMode: string;
    passwordHash: string;
    idleShortMin: number;
    absShortHours: number;
    idleRememberHours: number;
    absRememberDays: number;
    maxIpAttempts: number;
    ipLockoutMin: number;
  };
};

export type SiteAnnouncement = {
  active: boolean;
  tone: "info" | "success" | "warning";
  title: string;
  message: string;
  href: string;
  ctaLabel: string;
};

export type AdminNote = {
  id: number;
  title: string;
  body: string;
  category: "geral" | "conteudo" | "tecnico" | "urgente" | string;
  pinned: number;
  created_at: string;
  updated_at: string;
};

export type AdminTutorConfig = {
  enabled: boolean;
  maxRequestsPerHour: number;
  welcomeMessage: string;
};

export type AdminTutorPayload = {
  config: AdminTutorConfig;
  apiKeyConfigured: boolean;
  model: string;
  stats: {
    total: number;
    last24h: number;
    errors24h: number;
    avgLatencyMs: number;
    byMode: Array<{ mode: string; count: number }>;
  };
};

export type AdminNewsCuratorConfig = {
  enabled: boolean;
  intervalMinutes: number;
  maxCandidatesPerCycle: number;
};

export type AdminNewsSyncRun = {
  id: number;
  checkedAt: string;
  sourcesChecked: number;
  candidatesFound: number;
  itemsAdded: number;
  status: string;
  storageMode?: string;
};

export type AdminNewsCuratorPayload = {
  config: AdminNewsCuratorConfig;
  model: string;
  feedsCount: number;
  institutionsCount: number;
  storageSource: "d1" | "static_fallback";
  stats: {
    totalItems: number;
    distinctSources: number;
    axisCounts: Record<string, number>;
    topSources: Array<{ name: string; count: number }>;
    lastSync: AdminNewsSyncRun | null;
    syncRuns: AdminNewsSyncRun[];
  };
};

export function formatBrtFromIso(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const normalized = iso.includes("T") ? iso : `${iso.replace(" ", "T")}Z`;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/Sao_Paulo",
    }).format(date);
  } catch {
    return iso;
  }
}

export function formatBrtFromUnix(unixSeconds: number | null | undefined): string {
  if (!unixSeconds || !Number.isFinite(unixSeconds)) return "—";
  return formatBrtFromIso(new Date(unixSeconds * 1000).toISOString());
}

export function downloadTextFile(filename: string, content: string, mime = "application/json;charset=utf-8"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
