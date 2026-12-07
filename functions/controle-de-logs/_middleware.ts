import {
  BASE_SECURITY_HEADERS,
  type AdminEnv,
  type PagesEventContext,
} from "../../edge-lib/admin-auth";

export async function onRequest(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const url = new URL(context.request.url);
  const target = new URL("/admin/?tab=logs", url.origin).toString();
  return new Response(null, {
    status: 302,
    headers: {
      Location: target,
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow",
      ...BASE_SECURITY_HEADERS,
    },
  });
}
