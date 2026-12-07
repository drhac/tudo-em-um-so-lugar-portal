"use client";

import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  KeyRound,
  Lock,
  LogOut,
  Monitor,
  ShieldCheck,
  Unlock,
} from "lucide-react";

import {
  downloadTextFile,
  formatBrtFromIso,
  formatBrtFromUnix,
  type SecurityPayload,
} from "./admin-types";

const LEVEL_BADGE: Record<string, string> = {
  info: "border-exatas/40 bg-exatas/12 text-[#BAE6FD]",
  warn: "border-outros/45 bg-outros/15 text-[#FDE68A]",
  error: "border-rose-500/45 bg-rose-500/15 text-rose-200",
};

export function AdminSecurityTab({
  security,
  onLogoutAll,
  onClearRateLimits,
}: {
  security: SecurityPayload | null;
  onLogoutAll: () => Promise<void>;
  onClearRateLimits: () => Promise<void>;
}): ReactNode {
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [levelFilter, setLevelFilter] = useState<"all" | "info" | "warn" | "error">("all");

  if (!security) {
    return (
      <div className="rounded-2xl border border-line-strong bg-surface p-8 text-center text-sm text-text-muted">
        Dados de segurança ainda não carregados.
      </div>
    );
  }

  const filteredLogs =
    levelFilter === "all"
      ? security.logs
      : security.logs.filter((l) => l.level === levelFilter);

  const handleClearLimits = async () => {
    setBusy(true);
    try {
      await onClearRateLimits();
      setNotice("Todos os bloqueios temporários de rate-limit foram limpos no Cloudflare D1.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogoutAll = async () => {
    setBusy(true);
    try {
      await onLogoutAll();
    } finally {
      setBusy(false);
    }
  };

  const handleExportAudit = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `auditoria-seguranca-${stamp}.json`,
      JSON.stringify({ exportedAt: new Date().toISOString(), ...security }, null, 2),
    );
  };

  return (
    <div className="space-y-6">
      {notice ? (
        <div className="flex items-center gap-2 rounded-xl border border-naturezas/45 bg-naturezas/12 px-4 py-3 text-xs font-medium text-[#A7F3D0]">
          <CheckCircle2 size={14} aria-hidden="true" />
          {notice}
        </div>
      ) : null}

      {/* Security KPI Cards */}
      <section aria-label="Resumo de segurança" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Sessões ativas (D1)</span>
            <Monitor size={15} aria-hidden="true" className="text-naturezas" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
            {security.activeSessions}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Revogação instantânea no servidor
          </p>
        </div>

        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>IPs em bloqueio (rate-limit)</span>
            <Lock size={15} aria-hidden="true" className="text-outros" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
            {security.lockedClients}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Trava após {security.policy.maxIpAttempts} erros ({security.policy.ipLockoutMin} min)
          </p>
        </div>

        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Criptografia de credenciais</span>
            <KeyRound size={15} aria-hidden="true" className="text-exatas" />
          </div>
          <p className="mt-2 text-sm font-semibold text-text">
            {security.policy.passwordHash}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Segredos cifrados na Cloudflare · 0 no Git
          </p>
        </div>

        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Modo de autenticação</span>
            <ShieldCheck size={15} aria-hidden="true" className="text-humanas" />
          </div>
          <p className="mt-2 text-sm font-semibold text-text">Direto e limpo (sem 2FA)</p>
          <p className="mt-1 text-xs text-text-muted">
            HttpOnly · SameSite=Strict · CSRF Origin
          </p>
        </div>
      </section>

      {/* Active Sessions + Emergency Actions */}
      <section className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-text">Sessões Ativas e Controles de Emergência</h2>
            <p className="mt-1 text-xs text-text-muted">
              Sessões vinculadas ao navegador (User-Agent) e validadas por HMAC-SHA256 + D1.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleClearLimits}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text disabled:opacity-50"
            >
              <Unlock size={13} aria-hidden="true" className="text-exatas" />
              Limpar bloqueios IP
            </button>
            <button
              type="button"
              onClick={handleExportAudit}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
            >
              <Download size={13} aria-hidden="true" />
              Exportar Auditoria
            </button>
            {confirmLogoutAll ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/15 px-2.5 py-1">
                <AlertTriangle size={12} aria-hidden="true" className="text-rose-300" />
                <span className="text-[11px] font-medium text-rose-200">Encerrar todas?</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLogoutAll}
                  className="rounded bg-rose-500 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-600"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLogoutAll(false)}
                  className="rounded border border-line px-2 py-0.5 text-[11px] text-text-soft"
                >
                  Não
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmLogoutAll(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/12 px-3 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
              >
                <LogOut size={13} aria-hidden="true" />
                Encerrar todas as sessões
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {security.sessions.map((s) => (
            <div
              key={s.id}
              className={`rounded-xl border p-3.5 ${
                s.isCurrent
                  ? "border-naturezas/45 bg-naturezas/8"
                  : "border-line bg-surface-2/70"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-text">{s.label}</span>
                {s.isCurrent ? (
                  <span className="rounded-full border border-naturezas/45 bg-naturezas/15 px-2 py-0.5 text-[10px] font-semibold text-[#A7F3D0]">
                    Sessão atual
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-text-muted">#{s.id}</span>
                )}
              </div>
              <dl className="mt-2 space-y-1 text-[11px] text-text-muted">
                <div className="flex justify-between gap-2">
                  <dt>Criada:</dt>
                  <dd className="tabular-nums text-text-soft">{formatBrtFromUnix(s.createdAt)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Última atividade:</dt>
                  <dd className="tabular-nums text-text-soft">{formatBrtFromUnix(s.lastSeenAt)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Expira em:</dt>
                  <dd className="tabular-nums text-text-soft">{formatBrtFromUnix(s.expiresAt)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* Audit Logs Feed */}
      <section className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-text">
            Registro de Auditoria de Segurança (Cloudflare D1)
          </h2>
          <div className="flex items-center gap-1.5">
            {(["all", "info", "warn", "error"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`h-7 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                  levelFilter === lvl
                    ? "border-focus bg-focus/15 text-text"
                    : "border-line bg-surface-2 text-text-soft hover:text-text"
                }`}
              >
                {lvl === "all" ? "Todos" : lvl.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wider text-text-muted">
                <th className="py-2 pr-3 font-medium">Data / Hora (BRT)</th>
                <th className="py-2 pr-3 font-medium">Nível</th>
                <th className="py-2 pr-3 font-medium">Evento</th>
                <th className="py-2 pr-3 font-medium">IP</th>
                <th className="py-2 font-medium">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-text-muted">
                    Nenhum evento registrado neste filtro.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-2/40">
                    <td className="whitespace-nowrap py-2 pr-3 tabular-nums text-text-soft">
                      {formatBrtFromIso(log.ts)}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          LEVEL_BADGE[log.level] || LEVEL_BADGE.info
                        }`}
                      >
                        {log.level}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-text">{log.event}</td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-text-muted">{log.ip}</td>
                    <td className="max-w-xs truncate py-2 font-mono text-[11px] text-text-muted">
                      {log.details_json}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
