"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Shield,
  ShieldCheck,
} from "lucide-react";

import type { CurriculumAuditStatus } from "@/components/topics/controle-de-logs-view";
import { AdminDataTab } from "./admin-data-tab";
import { AdminLogsTab } from "./admin-logs-tab";
import { AdminOverviewTab } from "./admin-overview-tab";
import { AdminSecurityTab } from "./admin-security-tab";
import {
  formatBrtFromUnix,
  type AdminNewsCuratorConfig,
  type AdminNewsCuratorPayload,
  type AdminNote,
  type AdminTabId,
  type AdminTutorConfig,
  type AdminTutorPayload,
  type GithubWorkflowRun,
  type LogsPayload,
  type PortalManifest,
  type SecurityPayload,
  type SiteAnnouncement,
} from "./admin-types";

const DEFAULT_ANNOUNCEMENT: SiteAnnouncement = {
  active: false,
  tone: "info",
  title: "",
  message: "",
  href: "",
  ctaLabel: "",
};

const TABS: ReadonlyArray<{ id: AdminTabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
  { id: "logs", label: "Controle de Logs", icon: Activity },
  { id: "data", label: "Controle de Dados", icon: Database },
  { id: "security", label: "Segurança & Sessões", icon: ShieldCheck },
];

function parseTabParam(raw: string | null): AdminTabId {
  if (raw === "logs" || raw === "data" || raw === "security" || raw === "overview") {
    return raw;
  }
  return "overview";
}

export function AdminShell(): ReactNode {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<AdminTabId>(() => parseTabParam(searchParams.get("tab")));

  // Auth state
  const [authState, setAuthState] = useState<"checking" | "unauthenticated" | "authenticated">("checking");
  const [backendUnavailable, setBackendUnavailable] = useState(false);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Protected dashboard data
  const [loadingData, setLoadingData] = useState(false);
  const [logsData, setLogsData] = useState<LogsPayload | null>(null);
  const [auditStatus, setAuditStatus] = useState<CurriculumAuditStatus | null>(null);
  const [manifest, setManifest] = useState<PortalManifest | null>(null);
  const [security, setSecurity] = useState<SecurityPayload | null>(null);
  const [announcement, setAnnouncement] = useState<SiteAnnouncement>(DEFAULT_ANNOUNCEMENT);
  const [notes, setNotes] = useState<AdminNote[]>([]);
  const [tutorData, setTutorData] = useState<AdminTutorPayload | null>(null);
  const [newsCuratorData, setNewsCuratorData] = useState<AdminNewsCuratorPayload | null>(null);
  const [githubRuns, setGithubRuns] = useState<GithubWorkflowRun[]>([]);
  const [githubError, setGithubError] = useState<string | null>(null);

  useEffect(() => {
    const paramTab = searchParams.get("tab");
    if (paramTab) {
      setActiveTab(parseTabParam(paramTab));
    }
  }, [searchParams]);

  const loadProtectedData = useCallback(async () => {
    setLoadingData(true);
    try {
      const fetchJson = async <T,>(url: string): Promise<{ ok: boolean; status: number; data: T | null }> => {
        try {
          const res = await fetch(url, { credentials: "same-origin", cache: "no-store" });
          if (!res.ok) return { ok: false, status: res.status, data: null };
          return { ok: true, status: res.status, data: (await res.json()) as T };
        } catch {
          return { ok: false, status: 0, data: null };
        }
      };

      const [logsRes, auditRes, manifestRes, secRes, cfgRes, notesRes, ghRes, tutorRes, newsCuratorRes] = await Promise.all([
        fetchJson<LogsPayload>("/admin-data/auto-enrich-logs.json"),
        fetchJson<CurriculumAuditStatus>("/admin-data/curriculum-audit-status.json"),
        fetchJson<PortalManifest>("/admin-data/portal-manifest.json"),
        fetchJson<SecurityPayload>("/api/admin/security"),
        fetchJson<{ announcement: SiteAnnouncement }>("/api/admin/config"),
        fetchJson<{ notes: AdminNote[] }>("/api/admin/notes"),
        fetchJson<{ runs: GithubWorkflowRun[]; error?: string }>("/api/admin/github-status"),
        fetchJson<AdminTutorPayload>("/api/admin/tutor"),
        fetchJson<AdminNewsCuratorPayload>("/api/admin/news-curator"),
      ]);

      if (secRes.status === 401) {
        setAuthState("unauthenticated");
        return;
      }

      if (logsRes.data) setLogsData(logsRes.data);
      if (auditRes.data) setAuditStatus(auditRes.data);
      if (manifestRes.data) setManifest(manifestRes.data);
      if (secRes.data) setSecurity(secRes.data);
      if (cfgRes.data?.announcement) setAnnouncement(cfgRes.data.announcement);
      if (notesRes.data?.notes) setNotes(notesRes.data.notes);
      if (tutorRes.data) setTutorData(tutorRes.data);
      if (newsCuratorRes.data) setNewsCuratorData(newsCuratorRes.data);
      if (ghRes.data) {
        setGithubRuns(ghRes.data.runs || []);
        setGithubError(ghRes.data.error || null);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/me", { credentials: "same-origin", cache: "no-store" });
      if (res.status === 404) {
        setBackendUnavailable(true);
        setAuthState("unauthenticated");
        return;
      }
      if (!res.ok) {
        setAuthState("unauthenticated");
        return;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        expiresAt?: number | null;
      };
      if (data.authenticated) {
        setSessionExpiresAt(data.expiresAt ?? null);
        setAuthState("authenticated");
        void loadProtectedData();
      } else {
        setAuthState("unauthenticated");
      }
    } catch {
      setAuthState("unauthenticated");
    }
  }, [loadProtectedData]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, remember }),
      });

      if (res.status === 404) {
        setBackendUnavailable(true);
        setLoginError(
          "Backend administrativo indisponível neste servidor local. Em produção (Cloudflare Pages), o login funciona normalmente.",
        );
        return;
      }

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        expiresAt?: number;
      };

      if (!res.ok || !payload.ok) {
        setLoginError(payload.error || "Não foi possível entrar. Verifique suas credenciais.");
        return;
      }

      setPassword("");
      setSessionExpiresAt(payload.expiresAt ?? null);
      setAuthState("authenticated");
      void loadProtectedData();
    } catch {
      setLoginError("Falha de conexão com o servidor de autenticação.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
    } finally {
      setLogsData(null);
      setAuditStatus(null);
      setManifest(null);
      setSecurity(null);
      setNotes([]);
      setGithubRuns([]);
      setSessionExpiresAt(null);
      setAuthState("unauthenticated");
    }
  };

  const handleLogoutAll = async () => {
    await fetch("/api/admin/logout-all", { method: "POST", credentials: "same-origin" });
    setLogsData(null);
    setAuditStatus(null);
    setManifest(null);
    setSecurity(null);
    setNotes([]);
    setGithubRuns([]);
    setSessionExpiresAt(null);
    setAuthState("unauthenticated");
  };

  const handleClearRateLimits = async () => {
    const res = await fetch("/api/admin/clear-rate-limits", {
      method: "POST",
      credentials: "same-origin",
    });
    if (res.ok) {
      await loadProtectedData();
    }
  };

  const handleSaveAnnouncement = async (next: SiteAnnouncement) => {
    const res = await fetch("/api/admin/config", {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ announcement: next }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error || "Erro ao salvar configuração.");
    }
    const data = (await res.json()) as { announcement: SiteAnnouncement };
    setAnnouncement(data.announcement);
    void loadProtectedData();
  };

  const handleCreateNote = async (input: {
    title: string;
    body: string;
    category: string;
    pinned: boolean;
  }) => {
    const res = await fetch("/api/admin/notes", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error || "Erro ao salvar nota.");
    }
    const data = (await res.json()) as { notes: AdminNote[] };
    setNotes(data.notes || []);
  };

  const handleTogglePinNote = async (id: number, pinned: boolean) => {
    const res = await fetch(`/api/admin/notes/${id}`, {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned }),
    });
    if (res.ok) {
      setNotes((prev) =>
        prev
          .map((n) => (n.id === id ? { ...n, pinned: pinned ? 1 : 0 } : n))
          .sort((a, b) => b.pinned - a.pinned || b.id - a.id),
      );
    }
  };

  const handleDeleteNote = async (id: number) => {
    const res = await fetch(`/api/admin/notes/${id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
    }
  };

  const handleSaveTutorConfig = async (next: AdminTutorConfig) => {
    const res = await fetch("/api/admin/tutor", {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ config: next }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error || "Erro ao salvar configuração do Ômega Tutor.");
    }
    const data = (await res.json()) as { config: AdminTutorConfig };
    setTutorData((prev) => (prev ? { ...prev, config: data.config } : prev));
    void loadProtectedData();
  };

  const handleSaveNewsCuratorConfig = async (next: AdminNewsCuratorConfig) => {
    const res = await fetch("/api/admin/news-curator", {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ config: next }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error || "Erro ao salvar configuração da IA de Atualidades.");
    }
    const data = (await res.json()) as { config: AdminNewsCuratorConfig };
    setNewsCuratorData((prev) => (prev ? { ...prev, config: data.config } : prev));
    void loadProtectedData();
  };

  const handleSelectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("tab", tab);
      window.history.replaceState({}, "", nextUrl.toString());
    }
  };

  // Loading / Checking Session
  if (authState === "checking") {
    return (
      <div className="container-page flex min-h-[68vh] items-center justify-center py-16">
        <div className="flex items-center gap-3 rounded-2xl border border-line-strong bg-surface px-6 py-4 text-sm text-text-soft shadow-card">
          <Loader2 size={17} aria-hidden="true" className="animate-spin text-outros" />
          Verificando sessão administrativa…
        </div>
      </div>
    );
  }

  // Unauthenticated Login Gate (Clean, Zero 2FA, Zero Hints)
  if (authState === "unauthenticated") {
    return (
      <div className="relative isolate flex min-h-[76vh] items-center justify-center overflow-x-clip px-4 py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 overflow-hidden"
        >
          <div className="bg-grid-subtle absolute inset-0 opacity-60" />
          <div className="mx-auto h-72 w-[34rem] -translate-y-24 rounded-full bg-outros/15 blur-[110px]" />
        </div>

        <div className="w-full max-w-[420px] rounded-2xl border border-line-strong bg-surface/95 p-7 shadow-card backdrop-blur-xl sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-outros/45 bg-outros/12 text-outros shadow-[0_0_24px_rgba(245,158,11,0.18)]">
              <Shield size={22} aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-text">
              Painel Administrativo
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-text-soft">
              Acesso restrito ao controle de logs, automação 24h, dados e segurança do portal.
            </p>
          </div>

          {backendUnavailable ? (
            <div className="mt-5 rounded-xl border border-outros/50 bg-outros/15 p-3 text-xs leading-relaxed text-text">
              Ambiente estático local detectado (`next dev`). A autenticação segura roda automaticamente nas Cloudflare Pages Functions em produção.
            </div>
          ) : null}

          {loginError ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-danger/55 bg-danger/15 px-3.5 py-2.5 text-xs font-medium text-danger"
            >
              <AlertCircle size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{loginError}</span>
            </div>
          ) : null}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-user" className="block text-xs font-medium text-text-soft">
                Usuário
              </label>
              <input
                id="admin-user"
                name="username"
                type="text"
                autoComplete="username"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Digite seu usuário"
                className="mt-1.5 h-11 w-full rounded-xl border border-line-ui bg-deep px-3.5 text-sm text-text placeholder:text-text-muted transition-colors focus:border-outros/70 focus:outline-none focus:shadow-focus"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-medium text-text-soft">
                Senha
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-pass"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="h-11 w-full rounded-xl border border-line-ui bg-deep pl-3.5 pr-11 text-sm text-text placeholder:text-text-muted transition-colors focus:border-outros/70 focus:outline-none focus:shadow-focus"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
                >
                  {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-text-soft">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded accent-amber-400"
              />
              <span>Manter conectado neste navegador (7 dias)</span>
            </label>

            <button
              type="submit"
              disabled={submitting || !username.trim() || !password}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-outros bg-outros px-4 text-sm font-semibold text-[#0B0D12] shadow-[0_6px_20px_rgba(245,158,11,0.25)] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} aria-hidden="true" className="animate-spin" />
                  Validando acesso…
                </>
              ) : (
                <>
                  <Lock size={15} aria-hidden="true" />
                  Entrar no Painel
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-[11px] text-text-muted">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-text-soft transition-colors hover:text-text"
            >
              <ArrowLeft size={12} aria-hidden="true" />
              Voltar ao portal
            </Link>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={12} aria-hidden="true" className="text-naturezas" />
              Proteção Cloudflare D1
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="relative isolate overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden"
      >
        <div className="bg-grid-subtle absolute inset-0 opacity-65" />
        <div className="mx-auto h-64 w-[40rem] -translate-y-24 rounded-full bg-outros/15 blur-[110px]" />
      </div>

      <div className="container-page pb-16 pt-7 md:pt-10">
        {/* Top Admin Control Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-outros/50 bg-outros/15 px-3 py-1 text-xs font-semibold text-text">
              <ShieldCheck size={13} aria-hidden="true" className="text-outros" />
              Sessão Administrativa Ativa
              {sessionExpiresAt ? (
                <span className="font-normal text-text-soft">
                  · expira em {formatBrtFromUnix(sessionExpiresAt)}
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              Painel do Administrador
            </h1>
            <p className="mt-1.5 text-sm text-text-soft">
              Central exclusiva de logs da automação 24h, auditoria curricular, dados e segurança do portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loadingData}
              onClick={() => void loadProtectedData()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line-ui bg-surface px-3.5 text-xs font-medium text-text-soft transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                aria-hidden="true"
                className={loadingData ? "animate-spin text-exatas" : "text-exatas"}
              />
              Atualizar dados
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-danger/55 bg-danger/15 px-3.5 text-xs font-semibold text-danger transition-colors hover:bg-danger/25"
            >
              <LogOut size={14} aria-hidden="true" />
              Sair
            </button>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav
          aria-label="Seções do painel administrativo"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                  active
                    ? "border-outros/65 bg-outros/15 text-text"
                    : "border-line-strong bg-surface text-text-soft hover:border-line-ui hover:bg-surface-2 hover:text-text"
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Active Tab Content */}
        <div className="mt-6">
          {activeTab === "overview" ? (
            <AdminOverviewTab
              manifest={manifest}
              logsData={logsData}
              auditStatus={auditStatus}
              githubRuns={githubRuns}
              githubError={githubError}
              onNavigateTab={handleSelectTab}
            />
          ) : null}

          {activeTab === "logs" ? (
            <AdminLogsTab logsData={logsData} auditStatus={auditStatus} />
          ) : null}

          {activeTab === "data" ? (
            <AdminDataTab
              announcement={announcement}
              notes={notes}
              tutorData={tutorData}
              newsCuratorData={newsCuratorData}
              onSaveAnnouncement={handleSaveAnnouncement}
              onSaveTutorConfig={handleSaveTutorConfig}
              onSaveNewsCuratorConfig={handleSaveNewsCuratorConfig}
              onCreateNote={handleCreateNote}
              onTogglePinNote={handleTogglePinNote}
              onDeleteNote={handleDeleteNote}
            />
          ) : null}

          {activeTab === "security" ? (
            <AdminSecurityTab
              security={security}
              onLogoutAll={handleLogoutAll}
              onClearRateLimits={handleClearRateLimits}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
