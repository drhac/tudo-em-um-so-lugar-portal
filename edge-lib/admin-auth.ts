export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>;
  run(): Promise<{ success: boolean; meta?: Record<string, unknown> }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
}

export interface AdminEnv {
  ADMIN_DB?: D1Database;
  ADMIN_USERNAME_HASH?: string;
  ADMIN_PASSWORD_HASH?: string;
  SESSION_SIGNING_KEY?: string;
  TUTOR_AI_API_KEY?: string;
  TUTOR_AI_BASE_URL?: string;
  TUTOR_AI_MODEL?: string;
  GROQ_API_KEY?: string;
}

export interface TutorConfig {
  enabled: boolean;
  maxRequestsPerHour: number;
  welcomeMessage: string;
}

export interface NewsCuratorConfig {
  enabled: boolean;
  intervalMinutes: number;
  maxCandidatesPerCycle: number;
}

export const DEFAULT_NEWS_CURATOR_CONFIG: NewsCuratorConfig = {
  enabled: true,
  intervalMinutes: 30,
  maxCandidatesPerCycle: 18,
};

export const DEFAULT_TUTOR_CONFIG: TutorConfig = {
  enabled: true,
  maxRequestsPerHour: 25,
  welcomeMessage:
    "Olá! Sou o Ômega Tutor. Tire qualquer dúvida — do básico ao avançado — sobre ENEM, vestibulares ou qualquer uma das 316 aulas do portal. Quando você estiver em uma aula, eu também analiso a página atual e conecto com outras matérias.",
};

export interface PagesEventContext<E = AdminEnv> {
  request: Request;
  env: E;
  params: Record<string, string | string[]>;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
  waitUntil: (promise: Promise<unknown>) => void;
}

export const SESSION_COOKIE = "teusl_admin_session";
export const IDLE_SHORT_SECONDS = 60 * 60; // 1 hour
export const ABS_SHORT_SECONDS = 60 * 60 * 6; // 6 hours
export const IDLE_REMEMBER_SECONDS = 60 * 60 * 48; // 48 hours
export const ABS_REMEMBER_SECONDS = 60 * 60 * 24 * 7; // 7 days
export const LOGIN_WINDOW_SECONDS = 60 * 15; // 15 min
export const LOGIN_MAX_IP_ATTEMPTS = 5;
export const LOGIN_IP_LOCKOUT_SECONDS = 60 * 30; // 30 min
export const LOGIN_MAX_GLOBAL_ATTEMPTS = 20;
export const LOGIN_GLOBAL_LOCKOUT_SECONDS = 60 * 15; // 15 min

export const BASE_SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow",
      ...BASE_SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

export function sanitizeText(input: unknown, maxLen: number): string {
  return String(input ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeMultiline(input: unknown, maxLen: number): string {
  return String(input ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function describeBrowserLabel(ua: string): string {
  const lower = ua.toLowerCase();
  let browser = "Navegador";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("chrome/") && !lower.includes("edg/")) browser = "Chrome";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";

  let os = "Desktop";
  if (lower.includes("android")) os = "Android";
  else if (lower.includes("iphone") || lower.includes("ipad")) os = "iOS";
  else if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("mac os")) os = "macOS";
  else if (lower.includes("linux")) os = "Linux";

  return sanitizeText(`${browser} · ${os}`, 64) || "Navegador";
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const clean = hex.trim();
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) {
    return new Uint8Array(new ArrayBuffer(0));
  }
  const buf = new ArrayBuffer(clean.length / 2);
  const out = new Uint8Array(buf);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length === 0 || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function constantTimeEqualStr(a: string, b: string): boolean {
  const enc = new TextEncoder();
  return constantTimeEqual(enc.encode(a), enc.encode(b));
}

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return bytesToHex(new Uint8Array(buf));
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return bytesToHex(new Uint8Array(sig));
}

export async function verifyPbkdf2(input: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 50000 || iterations > 500000) return false;
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (salt.length < 8 || expected.length < 16) return false;

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(input),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    keyMaterial,
    expected.length * 8,
  );
  return constantTimeEqual(new Uint8Array(derived), expected);
}

export function getCookie(request: Request, name: string): string | null {
  const raw = request.headers.get("Cookie");
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const k = part.slice(0, eqIdx).trim();
    if (k === name) {
      try {
        return decodeURIComponent(part.slice(eqIdx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function buildSessionCookie(value: string, maxAge: number, isHttps: boolean): string {
  return [
    `${SESSION_COOKIE}=${value ? encodeURIComponent(value) : ""}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${maxAge}`,
    isHttps ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export function isSameOriginMutation(request: Request, url: URL): boolean {
  const origin = request.headers.get("Origin");
  if (origin) return origin === url.origin;
  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      return new URL(referer).origin === url.origin;
    } catch {
      return false;
    }
  }
  return false;
}

export async function recordAudit(
  env: AdminEnv,
  level: "info" | "warn" | "error",
  event: string,
  ip: string,
  details: Record<string, unknown> = {},
): Promise<void> {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level, event, ip, ...details }));
  if (!env.ADMIN_DB) return;
  try {
    await env.ADMIN_DB.prepare(
      `INSERT INTO audit_logs (level, event, ip, details_json) VALUES (?, ?, ?, ?)`,
    )
      .bind(level, event, ip, JSON.stringify(details))
      .run();
  } catch {
    // Never interrupt request handling if audit logging fails
  }
}

export async function checkRateLimit(
  env: AdminEnv,
  key: string,
): Promise<{ blocked: boolean; retryAfter: number }> {
  if (!env.ADMIN_DB) return { blocked: false, retryAfter: 0 };
  const now = Math.floor(Date.now() / 1000);
  const row = await env.ADMIN_DB.prepare(
    `SELECT attempts, window_start, locked_until FROM rate_limits WHERE key = ?`,
  )
    .bind(key)
    .first<{ attempts: number; window_start: number; locked_until: number }>();

  if (row && row.locked_until > now) {
    return { blocked: true, retryAfter: row.locked_until - now };
  }
  return { blocked: false, retryAfter: 0 };
}

export async function recordFailedAttempt(
  env: AdminEnv,
  key: string,
  maxAttempts: number,
  windowSeconds: number,
  lockoutSeconds: number,
): Promise<{ locked: boolean; attempts: number }> {
  if (!env.ADMIN_DB) return { locked: false, attempts: 1 };
  const now = Math.floor(Date.now() / 1000);
  const row = await env.ADMIN_DB.prepare(
    `SELECT attempts, window_start FROM rate_limits WHERE key = ?`,
  )
    .bind(key)
    .first<{ attempts: number; window_start: number }>();

  let attempts = 1;
  let windowStart = now;
  if (row && now - row.window_start <= windowSeconds) {
    attempts = row.attempts + 1;
    windowStart = row.window_start;
  }
  const lockedUntil = attempts >= maxAttempts ? now + lockoutSeconds : 0;
  await env.ADMIN_DB.prepare(
    `INSERT OR REPLACE INTO rate_limits (key, attempts, window_start, locked_until) VALUES (?, ?, ?, ?)`,
  )
    .bind(key, attempts, windowStart, lockedUntil)
    .run();
  return { locked: lockedUntil > 0, attempts };
}

export async function clearRateLimit(env: AdminEnv, key: string): Promise<void> {
  if (!env.ADMIN_DB) return;
  await env.ADMIN_DB.prepare(`DELETE FROM rate_limits WHERE key = ?`).bind(key).run();
}

export function normalizeTutorConfig(input: unknown): TutorConfig {
  const obj = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const rawMax = Number(obj.maxRequestsPerHour);
  const maxRequestsPerHour = Number.isFinite(rawMax)
    ? Math.min(200, Math.max(3, Math.floor(rawMax)))
    : DEFAULT_TUTOR_CONFIG.maxRequestsPerHour;
  const welcomeMessage =
    sanitizeText(obj.welcomeMessage, 280) || DEFAULT_TUTOR_CONFIG.welcomeMessage;
  return {
    enabled: obj.enabled !== false,
    maxRequestsPerHour,
    welcomeMessage,
  };
}

export async function getTutorConfig(env: AdminEnv): Promise<TutorConfig> {
  if (!env.ADMIN_DB) return DEFAULT_TUTOR_CONFIG;
  try {
    const row = await env.ADMIN_DB.prepare(
      `SELECT value_json FROM site_config WHERE key = 'tutor_config'`,
    ).first<{ value_json: string }>();
    if (!row?.value_json) return DEFAULT_TUTOR_CONFIG;
    return normalizeTutorConfig(JSON.parse(row.value_json));
  } catch {
    return DEFAULT_TUTOR_CONFIG;
  }
}

export function normalizeNewsCuratorConfig(input: unknown): NewsCuratorConfig {
  const obj = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const rawInterval = Number(obj.intervalMinutes);
  const intervalMinutes = Number.isFinite(rawInterval)
    ? Math.min(240, Math.max(15, Math.floor(rawInterval)))
    : DEFAULT_NEWS_CURATOR_CONFIG.intervalMinutes;
  const rawMax = Number(obj.maxCandidatesPerCycle);
  const maxCandidatesPerCycle = Number.isFinite(rawMax)
    ? Math.min(36, Math.max(6, Math.floor(rawMax)))
    : DEFAULT_NEWS_CURATOR_CONFIG.maxCandidatesPerCycle;
  return {
    enabled: obj.enabled !== false,
    intervalMinutes,
    maxCandidatesPerCycle,
  };
}

export async function getNewsCuratorConfig(env: AdminEnv): Promise<NewsCuratorConfig> {
  if (!env.ADMIN_DB) return DEFAULT_NEWS_CURATOR_CONFIG;
  try {
    const row = await env.ADMIN_DB.prepare(
      `SELECT value_json FROM site_config WHERE key = 'news_curator_config'`,
    ).first<{ value_json: string }>();
    if (!row?.value_json) return DEFAULT_NEWS_CURATOR_CONFIG;
    return normalizeNewsCuratorConfig(JSON.parse(row.value_json));
  } catch {
    return DEFAULT_NEWS_CURATOR_CONFIG;
  }
}

export async function consumeHourlyQuota(
  env: AdminEnv,
  key: string,
  maxRequests: number,
  windowSeconds = 3600,
): Promise<{ allowed: boolean; remaining: number; retryAfter: number }> {
  if (!env.ADMIN_DB) {
    return { allowed: true, remaining: maxRequests, retryAfter: 0 };
  }
  const now = Math.floor(Date.now() / 1000);
  const row = await env.ADMIN_DB.prepare(
    `SELECT attempts, window_start FROM rate_limits WHERE key = ?`,
  )
    .bind(key)
    .first<{ attempts: number; window_start: number }>();

  let attempts = 0;
  let windowStart = now;
  if (row && now - row.window_start < windowSeconds) {
    attempts = row.attempts;
    windowStart = row.window_start;
  }

  if (attempts >= maxRequests) {
    const retryAfter = Math.max(10, windowStart + windowSeconds - now);
    return { allowed: false, remaining: 0, retryAfter };
  }

  const nextAttempts = attempts + 1;
  await env.ADMIN_DB.prepare(
    `INSERT OR REPLACE INTO rate_limits (key, attempts, window_start, locked_until) VALUES (?, ?, ?, 0)`,
  )
    .bind(key, nextAttempts, windowStart)
    .run();

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - nextAttempts),
    retryAfter: 0,
  };
}

export interface VerifiedSession {
  valid: boolean;
  tokenHash?: string;
  username?: string;
  createdAt?: number;
  expiresAt?: number;
}

export async function createSession(
  request: Request,
  env: AdminEnv,
  ip: string,
  username: string,
  remember: boolean,
): Promise<{ cookieValue: string; expiresAt: number; maxAge: number }> {
  const signingKey = env.SESSION_SIGNING_KEY;
  if (!signingKey || !env.ADMIN_DB) throw new Error("Admin session infrastructure not configured");

  const rand = new Uint8Array(32);
  crypto.getRandomValues(rand);
  const rawToken = bytesToHex(rand);
  const sig = await hmacSha256Hex(signingKey, rawToken);
  const cookieValue = `${rawToken}.${sig}`;

  const ua = request.headers.get("User-Agent") || "none";
  const tokenHash = await sha256Hex(cookieValue);
  const ipHash = await sha256Hex(ip);
  const uaHash = await sha256Hex(ua);
  const label = describeBrowserLabel(ua);
  const now = Math.floor(Date.now() / 1000);
  const maxAge = remember ? ABS_REMEMBER_SECONDS : ABS_SHORT_SECONDS;
  const expiresAt = now + maxAge;

  await env.ADMIN_DB.prepare(
    `INSERT INTO admin_sessions (token_hash, username, ip_hash, ua_hash, label, created_at, last_seen_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(tokenHash, username, ipHash, uaHash, label, now, now, expiresAt)
    .run();

  await env.ADMIN_DB.prepare(`DELETE FROM admin_sessions WHERE expires_at < ?`).bind(now).run();
  return { cookieValue, expiresAt, maxAge };
}

export async function verifySession(request: Request, env: AdminEnv): Promise<VerifiedSession> {
  const signingKey = env.SESSION_SIGNING_KEY;
  if (!signingKey || !env.ADMIN_DB) return { valid: false };

  const cookieVal = getCookie(request, SESSION_COOKIE);
  if (!cookieVal) return { valid: false };
  const parts = cookieVal.split(".");
  if (parts.length !== 2) return { valid: false };

  const [rawToken, sig] = parts;
  if (!rawToken || !sig) return { valid: false };

  const expectedSig = await hmacSha256Hex(signingKey, rawToken);
  if (!constantTimeEqualStr(sig, expectedSig)) return { valid: false };

  const tokenHash = await sha256Hex(cookieVal);
  const row = await env.ADMIN_DB.prepare(
    `SELECT username, ua_hash, created_at, last_seen_at, expires_at FROM admin_sessions WHERE token_hash = ?`,
  )
    .bind(tokenHash)
    .first<{
      username: string;
      ua_hash: string;
      created_at: number;
      last_seen_at: number;
      expires_at: number;
    }>();

  if (!row) return { valid: false };

  const now = Math.floor(Date.now() / 1000);
  const currentUaHash = await sha256Hex(request.headers.get("User-Agent") || "none");
  const isExtended = row.expires_at - row.created_at > ABS_SHORT_SECONDS;
  const idleLimit = isExtended ? IDLE_REMEMBER_SECONDS : IDLE_SHORT_SECONDS;

  if (
    now > row.expires_at ||
    now - row.last_seen_at > idleLimit ||
    !constantTimeEqualStr(row.ua_hash, currentUaHash)
  ) {
    await env.ADMIN_DB.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`)
      .bind(tokenHash)
      .run();
    return { valid: false };
  }

  if (now - row.last_seen_at >= 60) {
    await env.ADMIN_DB.prepare(`UPDATE admin_sessions SET last_seen_at = ? WHERE token_hash = ?`)
      .bind(now, tokenHash)
      .run();
  }

  return {
    valid: true,
    tokenHash,
    username: row.username,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}
