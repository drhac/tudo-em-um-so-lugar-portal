import {
  BASE_SECURITY_HEADERS,
  type AdminEnv,
  type PagesEventContext,
  getTutorConfig,
} from "../../../edge-lib/admin-auth";

export async function onRequestGet(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const cfg = await getTutorConfig(context.env);
  const configured = Boolean(context.env.TUTOR_AI_API_KEY);
  const model = context.env.TUTOR_AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b";

  return new Response(
    JSON.stringify({
      enabled: cfg.enabled && configured,
      adminEnabled: cfg.enabled,
      configured,
      modelLabel: model.includes("nemotron") ? "Nemotron 120B" : model,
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
