import {
  BASE_SECURITY_HEADERS,
  type AdminEnv,
  type PagesEventContext,
} from "../../../edge-lib/admin-auth";

export async function onRequestGet(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=60, s-maxage=60",
    ...BASE_SECURITY_HEADERS,
  };

  try {
    if (!context.env.ADMIN_DB) {
      return new Response(JSON.stringify({ active: false }), { status: 200, headers });
    }
    const row = await context.env.ADMIN_DB.prepare(
      `SELECT value_json, updated_at FROM site_config WHERE key = 'announcement'`,
    ).first<{ value_json: string; updated_at?: string | null }>();

    if (!row?.value_json) {
      return new Response(JSON.stringify({ active: false }), { status: 200, headers });
    }

    const parsed = JSON.parse(row.value_json) as {
      active?: boolean;
      tone?: string;
      title?: string;
      message?: string;
      href?: string;
      ctaLabel?: string;
    };

    if (!parsed?.active || (!parsed.title && !parsed.message)) {
      return new Response(JSON.stringify({ active: false }), { status: 200, headers });
    }

    return new Response(
      JSON.stringify({
        active: true,
        tone: parsed.tone === "success" || parsed.tone === "warning" ? parsed.tone : "info",
        title: String(parsed.title ?? ""),
        message: String(parsed.message ?? ""),
        href: String(parsed.href ?? ""),
        ctaLabel: String(parsed.ctaLabel ?? ""),
        updatedAt: String(row.updated_at ?? ""),
      }),
      { status: 200, headers },
    );
  } catch {
    return new Response(JSON.stringify({ active: false }), { status: 200, headers });
  }
}
