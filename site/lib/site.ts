/** Origem pública do site em produção. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tudo-em-um-so-lugar.pages.dev"
).replace(/\/+$/, "");

export const SITE_NAME = "Ômega StudyS — Tudo em um só lugar";

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}
