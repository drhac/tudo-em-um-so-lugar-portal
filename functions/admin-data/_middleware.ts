import {
  BASE_SECURITY_HEADERS,
  type AdminEnv,
  type PagesEventContext,
  jsonResponse,
  verifySession,
} from "../../edge-lib/admin-auth";

export async function onRequest(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const sess = await verifySession(context.request, context.env);
  if (!sess.valid) {
    return jsonResponse({ error: "Acesso restrito ao administrador." }, 401);
  }

  const res = await context.next();
  const headers = new Headers(res.headers);
  headers.set("Cache-Control", "no-store, private");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  for (const [k, v] of Object.entries(BASE_SECURITY_HEADERS)) {
    headers.set(k, v);
  }

  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}
