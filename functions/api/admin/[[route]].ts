import {
  ABS_REMEMBER_SECONDS,
  ABS_SHORT_SECONDS,
  BASE_SECURITY_HEADERS,
  IDLE_REMEMBER_SECONDS,
  IDLE_SHORT_SECONDS,
  LOGIN_GLOBAL_LOCKOUT_SECONDS,
  LOGIN_IP_LOCKOUT_SECONDS,
  LOGIN_MAX_GLOBAL_ATTEMPTS,
  LOGIN_MAX_IP_ATTEMPTS,
  LOGIN_WINDOW_SECONDS,
  type AdminEnv,
  type PagesEventContext,
  buildSessionCookie,
  checkRateLimit,
  clearRateLimit,
  createSession,
  getClientIp,
  getNewsCuratorConfig,
  getTutorConfig,
  isSameOriginMutation,
  jsonResponse,
  normalizeNewsCuratorConfig,
  normalizeTutorConfig,
  recordAudit,
  recordFailedAttempt,
  sanitizeMultiline,
  sanitizeText,
  sha256Hex,
  verifyPbkdf2,
  verifySession,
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

const DEFAULT_ANNOUNCEMENT = {
  active: false,
  tone: "info" as "info" | "success" | "warning",
  title: "",
  message: "",
  href: "",
  ctaLabel: "",
};

function normalizeAnnouncement(input: unknown) {
  const obj = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const rawTone = sanitizeText(obj.tone, 20);
  const tone: "info" | "success" | "warning" =
    rawTone === "success" || rawTone === "warning" ? rawTone : "info";
  const rawHref = sanitizeText(obj.href, 220);
  const href =
    rawHref && (/^\/[a-zA-Z0-9/_?#=&.-]*$/.test(rawHref) || /^https?:\/\//i.test(rawHref))
      ? rawHref
      : "";
  return {
    active: Boolean(obj.active),
    tone,
    title: sanitizeText(obj.title, 100),
    message: sanitizeText(obj.message, 280),
    href,
    ctaLabel: sanitizeText(obj.ctaLabel, 40),
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function onRequest(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method;
  const ip = getClientIp(request);
  const isHttps = url.protocol === "https:";

  if (method === "OPTIONS") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      return new Response("Forbidden", { status: 403, headers: BASE_SECURITY_HEADERS });
    }
    return new Response(null, { status: 204, headers: BASE_SECURITY_HEADERS });
  }

  const contentLength = Number(request.headers.get("Content-Length") || "0");
  if (contentLength > 524_288) {
    return jsonResponse({ error: "Requisição muito grande." }, 413);
  }

  if (method !== "GET" && method !== "HEAD") {
    if (!isSameOriginMutation(request, url)) {
      await recordAudit(env, "warn", "csrf_origin_blocked", ip, {
        pathname,
        origin: request.headers.get("Origin") || "missing",
      });
      return jsonResponse({ error: "Origem não autorizada." }, 403);
    }
  }

  const subPath = pathname.replace(/^\/api\/admin\/?/, "").replace(/\/+$/, "");

  try {
    // 1. Public Auth Status
    if (subPath === "me" && method === "GET") {
      const sess = await verifySession(request, env);
      return jsonResponse({
        authenticated: sess.valid,
        username: sess.valid ? sess.username || "Administrador" : null,
        createdAt: sess.valid ? sess.createdAt : null,
        expiresAt: sess.valid ? sess.expiresAt : null,
      });
    }

    // 2. Login (Username + Password PBKDF2-SHA256, NO 2FA, D1 Rate Limit)
    if (subPath === "login" && method === "POST") {
      if (
        !env.ADMIN_DB ||
        !env.ADMIN_USERNAME_HASH ||
        !env.ADMIN_PASSWORD_HASH ||
        !env.SESSION_SIGNING_KEY
      ) {
        await recordAudit(env, "error", "security_secrets_missing", ip);
        return jsonResponse({ error: "Configuração de segurança incompleta no servidor." }, 500);
      }

      const globalLimit = await checkRateLimit(env, "login_global");
      if (globalLimit.blocked) {
        await recordAudit(env, "warn", "login_global_rate_limited", ip, {
          retryAfter: globalLimit.retryAfter,
        });
        return jsonResponse(
          {
            error: `Muitas tentativas detectadas. Aguarde ${Math.ceil(globalLimit.retryAfter / 60)} min.`,
          },
          429,
          { "Retry-After": String(globalLimit.retryAfter) },
        );
      }

      const ipLimitKey = `login_ip:${ip}`;
      const ipLimit = await checkRateLimit(env, ipLimitKey);
      if (ipLimit.blocked) {
        await recordAudit(env, "warn", "login_ip_rate_limited", ip, {
          retryAfter: ipLimit.retryAfter,
        });
        return jsonResponse(
          {
            error: `Acesso temporariamente bloqueado. Tente novamente em ${Math.ceil(ipLimit.retryAfter / 60)} min.`,
          },
          429,
          { "Retry-After": String(ipLimit.retryAfter) },
        );
      }

      const body = (await request.json().catch(() => ({}))) as {
        username?: string;
        password?: string;
        remember?: boolean;
      };
      const rawUser = String(body.username ?? "").trim().toLowerCase();
      const rawPass = String(body.password ?? "");
      const remember = body.remember !== false;

      // Always verify both hashes in parallel (no short-circuiting)
      const [userOk, passOk] = await Promise.all([
        verifyPbkdf2(rawUser, env.ADMIN_USERNAME_HASH),
        verifyPbkdf2(rawPass, env.ADMIN_PASSWORD_HASH),
      ]);

      if (!userOk || !passOk) {
        await sleep(200);
        const ipRes = await recordFailedAttempt(
          env,
          ipLimitKey,
          LOGIN_MAX_IP_ATTEMPTS,
          LOGIN_WINDOW_SECONDS,
          LOGIN_IP_LOCKOUT_SECONDS,
        );
        await recordFailedAttempt(
          env,
          "login_global",
          LOGIN_MAX_GLOBAL_ATTEMPTS,
          LOGIN_WINDOW_SECONDS,
          LOGIN_GLOBAL_LOCKOUT_SECONDS,
        );
        await recordAudit(env, "warn", "admin_login_failed", ip, {
          attempts: ipRes.attempts,
          locked: ipRes.locked,
        });
        return jsonResponse({ error: "Usuário ou senha inválidos." }, 401);
      }

      await clearRateLimit(env, ipLimitKey);
      const { cookieValue, expiresAt, maxAge } = await createSession(
        request,
        env,
        ip,
        "Administrador",
        remember,
      );
      await recordAudit(env, "info", "admin_login_success", ip, { remember });

      return jsonResponse(
        {
          ok: true,
          username: "Administrador",
          expiresAt,
          remember,
        },
        200,
        {
          "Set-Cookie": buildSessionCookie(cookieValue, maxAge, isHttps),
        },
      );
    }

    // 3. Logout (single session)
    if (subPath === "logout" && method === "POST") {
      const sess = await verifySession(request, env);
      if (sess.valid && sess.tokenHash && env.ADMIN_DB) {
        await env.ADMIN_DB.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`)
          .bind(sess.tokenHash)
          .run();
        await recordAudit(env, "info", "admin_logout", ip);
      }
      return jsonResponse({ ok: true }, 200, {
        "Set-Cookie": buildSessionCookie("", 0, isHttps),
      });
    }

    // ---- ALL ROUTES BELOW REQUIRE AUTHENTICATED SESSION ----
    const sess = await verifySession(request, env);
    if (!sess.valid || !env.ADMIN_DB) {
      return jsonResponse({ error: "Sessão expirada ou não autorizada." }, 401);
    }

    // 4. Logout ALL active sessions
    if (subPath === "logout-all" && method === "POST") {
      await env.ADMIN_DB.prepare(`DELETE FROM admin_sessions`).run();
      await recordAudit(env, "warn", "admin_logout_all_sessions", ip);
      return jsonResponse({ ok: true }, 200, {
        "Set-Cookie": buildSessionCookie("", 0, isHttps),
      });
    }

    // 5. Clear rate limits
    if (subPath === "clear-rate-limits" && method === "POST") {
      await env.ADMIN_DB.prepare(`DELETE FROM rate_limits`).run();
      await recordAudit(env, "info", "rate_limits_cleared", ip);
      return jsonResponse({ ok: true });
    }

    // 6. Security & Audit Dashboard
    if (subPath === "security" && method === "GET") {
      const now = Math.floor(Date.now() / 1000);
      const [logsRes, sessionsRes, lockRes, migRes] = await Promise.all([
        env.ADMIN_DB.prepare(
          `SELECT id, ts, level, event, ip, details_json FROM audit_logs ORDER BY id DESC LIMIT 60`,
        ).all<{
          id: number;
          ts: string;
          level: string;
          event: string;
          ip: string;
          details_json: string;
        }>(),
        env.ADMIN_DB.prepare(
          `SELECT token_hash, label, created_at, last_seen_at, expires_at FROM admin_sessions WHERE expires_at > ? ORDER BY last_seen_at DESC`,
        )
          .bind(now)
          .all<{
            token_hash: string;
            label: string;
            created_at: number;
            last_seen_at: number;
            expires_at: number;
          }>(),
        env.ADMIN_DB.prepare(
          `SELECT COUNT(*) as lockedCount FROM rate_limits WHERE locked_until > ?`,
        )
          .bind(now)
          .first<{ lockedCount: number }>(),
        env.ADMIN_DB.prepare(
          `SELECT version, applied_at FROM schema_migrations ORDER BY version ASC`,
        ).all<{ version: string; applied_at: string }>(),
      ]);

      const sessions = (sessionsRes.results || []).map((row) => ({
        id: row.token_hash.slice(0, 10),
        label: row.label,
        createdAt: row.created_at,
        lastSeenAt: row.last_seen_at,
        expiresAt: row.expires_at,
        isCurrent: row.token_hash === sess.tokenHash,
      }));

      return jsonResponse({
        logs: logsRes.results || [],
        activeSessions: sessions.length,
        sessions,
        lockedClients: lockRes?.lockedCount ?? 0,
        migrations: migRes.results || [],
        policy: {
          mfaRequired: false,
          authMode: "Acesso direto protegido (PBKDF2 + HMAC + D1)",
          passwordHash: "PBKDF2-SHA256 (100k iter.)",
          idleShortMin: IDLE_SHORT_SECONDS / 60,
          absShortHours: ABS_SHORT_SECONDS / 3600,
          idleRememberHours: IDLE_REMEMBER_SECONDS / 3600,
          absRememberDays: ABS_REMEMBER_SECONDS / 86400,
          maxIpAttempts: LOGIN_MAX_IP_ATTEMPTS,
          ipLockoutMin: LOGIN_IP_LOCKOUT_SECONDS / 60,
        },
      });
    }

    // 7. Live GitHub Actions Workflow Status
    if (subPath === "github-status" && method === "GET") {
      try {
        const ghRes = await fetch(
          "https://api.github.com/repos/drhac/tudo-em-um-so-lugar-portal/actions/runs?per_page=10",
          {
            headers: {
              Accept: "application/vnd.github+json",
              "User-Agent": "TudoEmUmAdmin/1.0",
            },
          },
        );
        if (!ghRes.ok) {
          return jsonResponse({
            runs: [],
            error: `GitHub API retornou status ${ghRes.status}.`,
            fetchedAt: new Date().toISOString(),
          });
        }
        const data = (await ghRes.json()) as {
          workflow_runs?: Array<{
            id: number;
            name: string;
            status: string;
            conclusion: string | null;
            event: string;
            display_title: string;
            created_at: string;
            updated_at: string;
            html_url: string;
            run_number: number;
          }>;
        };
        const runs = (data.workflow_runs || []).map((r) => ({
          id: r.id,
          runNumber: r.run_number,
          name: r.name,
          status: r.status,
          conclusion: r.conclusion,
          event: r.event,
          displayTitle: r.display_title,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          htmlUrl: r.html_url,
        }));
        return jsonResponse({ runs, fetchedAt: new Date().toISOString() });
      } catch {
        return jsonResponse({
          runs: [],
          error: "Não foi possível consultar o GitHub Actions no momento.",
          fetchedAt: new Date().toISOString(),
        });
      }
    }

    // 8. Site Config (Announcement Banner & Portal Controls)
    if (subPath === "config" && method === "GET") {
      const row = await env.ADMIN_DB.prepare(
        `SELECT value_json, updated_at FROM site_config WHERE key = 'announcement'`,
      ).first<{ value_json: string; updated_at: string }>();
      let announcement = DEFAULT_ANNOUNCEMENT;
      if (row?.value_json) {
        try {
          announcement = normalizeAnnouncement(JSON.parse(row.value_json));
        } catch {
          announcement = DEFAULT_ANNOUNCEMENT;
        }
      }
      return jsonResponse({ announcement, updatedAt: row?.updated_at ?? null });
    }

    if (subPath === "config" && method === "PUT") {
      const body = (await request.json().catch(() => ({}))) as { announcement?: unknown };
      const announcement = normalizeAnnouncement(body.announcement);
      await env.ADMIN_DB.prepare(
        `INSERT OR REPLACE INTO site_config (key, value_json, updated_at) VALUES ('announcement', ?, datetime('now'))`,
      )
        .bind(JSON.stringify(announcement))
        .run();
      await recordAudit(env, "info", "config_updated", ip, {
        announcementActive: announcement.active,
        tone: announcement.tone,
      });
      return jsonResponse({ ok: true, announcement });
    }

    // 9. Admin Operational Notes CRUD (D1)
    if (subPath === "notes" && method === "GET") {
      const res = await env.ADMIN_DB.prepare(
        `SELECT id, title, body, category, pinned, created_at, updated_at FROM admin_notes ORDER BY pinned DESC, id DESC LIMIT 100`,
      ).all<{
        id: number;
        title: string;
        body: string;
        category: string;
        pinned: number;
        created_at: string;
        updated_at: string;
      }>();
      return jsonResponse({ notes: res.results || [] });
    }

    if (subPath === "notes" && method === "POST") {
      const body = (await request.json().catch(() => ({}))) as {
        title?: unknown;
        body?: unknown;
        category?: unknown;
        pinned?: unknown;
      };
      const title = sanitizeText(body.title, 120);
      const noteBody = sanitizeMultiline(body.body, 2000);
      const rawCat = sanitizeText(body.category, 24);
      const category = ["geral", "conteudo", "tecnico", "urgente"].includes(rawCat)
        ? rawCat
        : "geral";
      const pinned = body.pinned ? 1 : 0;
      if (!title) {
        return jsonResponse({ error: "Informe um título para a nota." }, 400);
      }

      await env.ADMIN_DB.prepare(
        `INSERT INTO admin_notes (title, body, category, pinned) VALUES (?, ?, ?, ?)`,
      )
        .bind(title, noteBody, category, pinned)
        .run();
      await recordAudit(env, "info", "admin_note_created", ip, { category, pinned: Boolean(pinned) });

      const res = await env.ADMIN_DB.prepare(
        `SELECT id, title, body, category, pinned, created_at, updated_at FROM admin_notes ORDER BY pinned DESC, id DESC LIMIT 100`,
      ).all();
      return jsonResponse({ ok: true, notes: res.results || [] }, 201);
    }

    const noteMatch = subPath.match(/^notes\/(\d+)$/);
    if (noteMatch && method === "PATCH") {
      const noteId = Number(noteMatch[1]);
      const body = (await request.json().catch(() => ({}))) as { pinned?: unknown };
      const pinned = body.pinned ? 1 : 0;
      await env.ADMIN_DB.prepare(
        `UPDATE admin_notes SET pinned = ?, updated_at = datetime('now') WHERE id = ?`,
      )
        .bind(pinned, noteId)
        .run();
      await recordAudit(env, "info", "admin_note_updated", ip, { noteId, pinned: Boolean(pinned) });
      return jsonResponse({ ok: true });
    }

    if (noteMatch && method === "DELETE") {
      const noteId = Number(noteMatch[1]);
      await env.ADMIN_DB.prepare(`DELETE FROM admin_notes WHERE id = ?`).bind(noteId).run();
      await recordAudit(env, "info", "admin_note_deleted", ip, { noteId });
      return jsonResponse({ ok: true });
    }

    // 10. Ômega Tutor AI Control & Usage Telemetry (D1)
    if (subPath === "tutor" && method === "GET") {
      const [config, totalRes, dayRes, errRes, avgRes, modeRes] = await Promise.all([
        getTutorConfig(env),
        env.ADMIN_DB.prepare(`SELECT COUNT(*) as total FROM tutor_usage`).first<{ total: number }>(),
        env.ADMIN_DB.prepare(
          `SELECT COUNT(*) as last24h FROM tutor_usage WHERE ts >= datetime('now', '-24 hours')`,
        ).first<{ last24h: number }>(),
        env.ADMIN_DB.prepare(
          `SELECT COUNT(*) as errors24h FROM tutor_usage WHERE ts >= datetime('now', '-24 hours') AND status != 'ok'`,
        ).first<{ errors24h: number }>(),
        env.ADMIN_DB.prepare(
          `SELECT ROUND(AVG(latency_ms)) as avgLatencyMs FROM tutor_usage WHERE ts >= datetime('now', '-24 hours') AND status = 'ok'`,
        ).first<{ avgLatencyMs: number | null }>(),
        env.ADMIN_DB.prepare(
          `SELECT mode, COUNT(*) as count FROM tutor_usage WHERE ts >= datetime('now', '-7 days') GROUP BY mode ORDER BY count DESC`,
        ).all<{ mode: string; count: number }>(),
      ]);

      return jsonResponse({
        config,
        apiKeyConfigured: Boolean(env.TUTOR_AI_API_KEY),
        model: env.TUTOR_AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b",
        stats: {
          total: totalRes?.total ?? 0,
          last24h: dayRes?.last24h ?? 0,
          errors24h: errRes?.errors24h ?? 0,
          avgLatencyMs: avgRes?.avgLatencyMs ?? 0,
          byMode: modeRes.results || [],
        },
      });
    }

    if (subPath === "tutor" && method === "PUT") {
      const body = (await request.json().catch(() => ({}))) as { config?: unknown };
      const config = normalizeTutorConfig(body.config);
      await env.ADMIN_DB.prepare(
        `INSERT OR REPLACE INTO site_config (key, value_json, updated_at) VALUES ('tutor_config', ?, datetime('now'))`,
      )
        .bind(JSON.stringify(config))
        .run();
      await recordAudit(env, "info", "tutor_config_updated", ip, {
        enabled: config.enabled,
        maxRequestsPerHour: config.maxRequestsPerHour,
      });
      return jsonResponse({ ok: true, config });
    }

    // 10B. News Curator AI Control & Telemetry (D1 + static fallback)
    if (subPath === "news-curator" && method === "GET") {
      const config = await getNewsCuratorConfig(env);
      let items: NormalizedNewsItem[] = [];
      let syncRuns: NormalizedSyncRun[] = [];
      let storageSource: "d1" | "static_fallback" = "d1";

      try {
        await ensureNewsTables(env.ADMIN_DB);
        const [newsRes, runsRes] = await Promise.all([
          env.ADMIN_DB.prepare(
            `SELECT url_hash, title, summary, repertory_tip, axis, secondary_axes_json,
                    topics_json, subjects_json, source_name, source_domain, source_url,
                    published_at, published_date, curated_at, relevance_score
             FROM curated_news ORDER BY published_at DESC LIMIT 3500`,
          ).all<CuratedNewsRow>(),
          env.ADMIN_DB.prepare(
            `SELECT id, checked_at, sources_checked, candidates_found, items_added, status, error_note
             FROM news_sync_runs ORDER BY id DESC LIMIT 10`,
          ).all<NewsSyncRunRow>(),
        ]);
        items = (newsRes.results || []).map(mapNewsRow);
        syncRuns = (runsRes.results || []).map(mapSyncRunRow);
      } catch {
        items = [];
        syncRuns = [];
      }

      if (items.length === 0) {
        try {
          const origin = new URL(request.url).origin;
          const fb = await fetch(`${origin}/data/atualidades-feed.json`, {
            headers: { Accept: "application/json" },
          });
          if (fb.ok) {
            const parsed = (await fb.json()) as {
              items?: NormalizedNewsItem[];
              syncRuns?: NormalizedSyncRun[];
            };
            if (Array.isArray(parsed.items)) {
              items = parsed.items;
              storageSource = "static_fallback";
            }
            if (Array.isArray(parsed.syncRuns) && syncRuns.length === 0) {
              syncRuns = parsed.syncRuns.slice(0, 10);
            }
          }
        } catch {
          // ignore fallback read errors
        }
      }

      const axisCounts: Record<EdgeRepertoryAxisId, number> = {
        educacao: 0,
        ambiental: 0,
        geografico: 0,
        social: 0,
        historico: 0,
        saude: 0,
      };
      const sourceCounts = new Map<string, number>();
      for (const it of items) {
        if (EDGE_VALID_AXES.has(it.axis)) axisCounts[it.axis] += 1;
        if (it.sourceName) sourceCounts.set(it.sourceName, (sourceCounts.get(it.sourceName) || 0) + 1);
      }

      const topSources = Array.from(sourceCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, count]) => ({ name, count }));

      return jsonResponse({
        config,
        model: env.TUTOR_AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b",
        feedsCount: 33,
        institutionsCount: 20,
        storageSource,
        stats: {
          totalItems: items.length,
          distinctSources: sourceCounts.size,
          axisCounts,
          topSources,
          lastSync: syncRuns[0] || null,
          syncRuns: syncRuns.slice(0, 8),
        },
      });
    }

    if (subPath === "news-curator" && method === "PUT") {
      const body = (await request.json().catch(() => ({}))) as { config?: unknown };
      const config = normalizeNewsCuratorConfig(body.config);
      await env.ADMIN_DB.prepare(
        `INSERT OR REPLACE INTO site_config (key, value_json, updated_at) VALUES ('news_curator_config', ?, datetime('now'))`,
      )
        .bind(JSON.stringify(config))
        .run();
      await recordAudit(env, "info", "news_curator_config_updated", ip, {
        enabled: config.enabled,
        intervalMinutes: config.intervalMinutes,
        maxCandidatesPerCycle: config.maxCandidatesPerCycle,
      });
      return jsonResponse({ ok: true, config });
    }

    // 11. Cloud Backup Export (D1 config + notes + recent audit logs + SHA-256)
    if (subPath === "export-cloud" && method === "GET") {
      const [cfgRes, notesRes, auditRes] = await Promise.all([
        env.ADMIN_DB.prepare(`SELECT key, value_json, updated_at FROM site_config`).all(),
        env.ADMIN_DB.prepare(
          `SELECT id, title, body, category, pinned, created_at, updated_at FROM admin_notes ORDER BY id DESC`,
        ).all(),
        env.ADMIN_DB.prepare(
          `SELECT id, ts, level, event, ip, details_json FROM audit_logs ORDER BY id DESC LIMIT 100`,
        ).all(),
      ]);
      const cloudData = {
        siteConfig: cfgRes.results || [],
        adminNotes: notesRes.results || [],
        recentAuditLogs: auditRes.results || [],
      };
      const checksum = await sha256Hex(JSON.stringify(cloudData));
      await recordAudit(env, "info", "cloud_backup_exported", ip, {
        notesCount: cloudData.adminNotes.length,
        checksum: checksum.slice(0, 12),
      });
      return jsonResponse({
        version: 1,
        exportedAt: new Date().toISOString(),
        checksum,
        ...cloudData,
      });
    }

    return jsonResponse({ error: "Rota administrativa não encontrada." }, 404);
  } catch (err) {
    console.error("Admin API error:", err);
    return jsonResponse({ error: "Erro interno no servidor administrativo." }, 500);
  }
}
