import {
  BASE_SECURITY_HEADERS,
  type AdminEnv,
  type PagesEventContext,
  getTutorConfig,
} from "../../../edge-lib/admin-auth";

export async function onRequestGet(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const cfg = await getTutorConfig(context.env);
  const configured = Boolean(context.env.TUTOR_AI_API_KEY);

  return new Response(
    JSON.stringify({
      enabled: cfg.enabled && configured,
      adminEnabled: cfg.enabled,
      configured,
      maxRequestsPerHour: cfg.maxRequestsPerHour,
      welcomeMessage: cfg.welcomeMessage,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=30, s-maxage=30",
        ...BASE_SECURITY_HEADERS,
      },
    },
  );
}
