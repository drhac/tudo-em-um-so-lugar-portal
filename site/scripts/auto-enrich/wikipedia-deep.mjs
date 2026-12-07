/**
 * Coletor profundo da Wikipédia PT + EN (licença CC BY-SA 4.0) com orçamento
 * rígido de caracteres para fornecer densidade enciclopédica real sem estourar
 * o contexto nem disparar HTTP 429 na API de IA.
 */

const USER_AGENT = "TudoEmUmSoLugarEncyclopediaBot/2.0 (educacional; contato-local)";

const IGNORED_SECTIONS = new Set([
  "ver também",
  "veja também",
  "referências",
  "notas",
  "notas e referências",
  "bibliografia",
  "ligações externas",
  "links externos",
  "leitura adicional",
  "galeria",
  "see also",
  "references",
  "notes",
  "external links",
  "further reading",
  "bibliography",
  "gallery",
]);

function normalizeHeader(h) {
  return String(h || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchJson(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function searchWikiTitle(lang, query) {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query,
  )}&srlimit=3&utf8=1&format=json`;
  const data = await fetchJson(url);
  const hits = data?.query?.search || [];
  if (hits.length === 0) return null;
  // Evita páginas de desambiguação
  const cleanHit = hits.find(
    (h) => !/\(desambigua|disambiguation\)/i.test(h.title || ""),
  );
  return (cleanHit || hits[0]).title || null;
}

async function fetchWikiArticleData(lang, title) {
  const [extractData, sectionsData] = await Promise.all([
    fetchJson(
      `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts|langlinks&explaintext=1&exsectionformat=wiki&lllang=en&lllimit=1&titles=${encodeURIComponent(
        title,
      )}&utf8=1&format=json`,
    ),
    fetchJson(
      `https://${lang}.wikipedia.org/w/api.php?action=parse&prop=sections&page=${encodeURIComponent(
        title,
      )}&utf8=1&format=json`,
    ),
  ]);

  const pages = extractData?.query?.pages || {};
  const pageObj = Object.values(pages)[0];
  const rawExtract = typeof pageObj?.extract === "string" ? pageObj.extract : "";
  const enTitle =
    lang === "pt" && Array.isArray(pageObj?.langlinks) && pageObj.langlinks[0]?.["*"]
      ? pageObj.langlinks[0]["*"]
      : null;

  const rawSections = Array.isArray(sectionsData?.parse?.sections)
    ? sectionsData.parse.sections
    : [];

  const sectionNames = rawSections
    .map((s) => String(s.line || "").replace(/<[^>]+>/g, "").trim())
    .filter((name) => name && !IGNORED_SECTIONS.has(normalizeHeader(name)));

  return { title, rawExtract, sectionNames, enTitle };
}

/**
 * Quebra um extrato wiki (`== Seção ==`) em blocos limpos, removendo seções
 * finais (Referências, Ver também, Ligações externas) e compactando até maxChars.
 */
function selectRichExtract(rawExtract, maxChars) {
  if (!rawExtract) return "";
  const parts = rawExtract.split(/\n(?=={2,3}\s+[^=]+?\s+={2,3}\n)/);
  const kept = [];
  let total = 0;

  for (const part of parts) {
    const clean = part.trim();
    if (!clean) continue;
    const headingMatch = clean.match(/^={2,3}\s+(.+?)\s+={2,3}/);
    if (headingMatch) {
      const norm = normalizeHeader(headingMatch[1]);
      if (IGNORED_SECTIONS.has(norm)) continue;
    }
    const compact = clean
      .replace(/^={2,3}\s+(.+?)\s+={2,3}$/gm, "[$1]")
      .replace(/\n{3,}/g, "\n\n");

    if (total + compact.length <= maxChars) {
      kept.push(compact);
      total += compact.length + 2;
    } else {
      const remaining = maxChars - total;
      if (remaining > 280) {
        kept.push(`${compact.slice(0, remaining).trim()}...`);
      }
      break;
    }
  }

  return kept.join("\n\n").trim();
}

/**
 * Busca panorama profundo (sumário de seções + trechos técnicos PT e EN)
 * para alimentar o Arquiteto de Capítulos (Blueprint).
 */
export async function fetchWikipediaTopicOverview({ subject, slug }) {
  const baseQuery = slug.replace(/-/g, " ");
  let ptTitle = await searchWikiTitle("pt", `${baseQuery} ${subject}`);
  if (!ptTitle) {
    ptTitle = await searchWikiTitle("pt", baseQuery);
  }

  let ptData = null;
  if (ptTitle) {
    ptData = await fetchWikiArticleData("pt", ptTitle);
  }

  let enData = null;
  const enTitle = ptData?.enTitle || (await searchWikiTitle("en", baseQuery));
  if (enTitle) {
    enData = await fetchWikiArticleData("en", enTitle);
  }

  const lines = [];
  if (ptData?.title) {
    lines.push(`Artigo Wikipédia PT: "${ptData.title}"`);
    if (ptData.sectionNames.length > 0) {
      lines.push(`Seções Wikipédia PT: ${ptData.sectionNames.slice(0, 22).join(" | ")}`);
    }
  }
  if (enData?.title && enData.sectionNames.length > 0) {
    lines.push(`Artigo Wikipédia EN: "${enData.title}"`);
    lines.push(`Seções Wikipédia EN: ${enData.sectionNames.slice(0, 22).join(" | ")}`);
  }

  const ptExcerpt = selectRichExtract(ptData?.rawExtract || "", 1800);
  if (ptExcerpt) {
    lines.push(`\nTrecho técnico Wikipédia PT:\n${ptExcerpt}`);
  }
  if (enData?.rawExtract && ptExcerpt.length < 1300) {
    const enExcerpt = selectRichExtract(enData.rawExtract, 1200);
    if (enExcerpt) {
      lines.push(`\nTrecho técnico complementar Wikipédia EN:\n${enExcerpt}`);
    }
  }

  return {
    ptTitle: ptData?.title || null,
    enTitle: enData?.title || null,
    summaryBlock: lines.join("\n").slice(0, 3400).trim(),
  };
}

/**
 * Busca base factual específica para UM capítulo enciclopédico (PT + EN),
 * respeitando orçamento rígido de caracteres para evitar excesso de tokens / 429.
 */
export async function fetchWikipediaForChapter({
  subject,
  slug,
  chapterQuery,
  maxChars = 3200,
}) {
  const primaryQuery = String(chapterQuery || slug.replace(/-/g, " ")).trim();
  let ptTitle = await searchWikiTitle("pt", `${primaryQuery} ${subject}`);
  if (!ptTitle) ptTitle = await searchWikiTitle("pt", primaryQuery);
  if (!ptTitle) ptTitle = await searchWikiTitle("pt", slug.replace(/-/g, " "));

  const blocks = [];
  let enTitle = null;

  if (ptTitle) {
    const ptData = await fetchWikiArticleData("pt", ptTitle);
    enTitle = ptData.enTitle;
    const ptText = selectRichExtract(ptData.rawExtract, Math.round(maxChars * 0.7));
    if (ptText) {
      blocks.push(`Wikipédia PT ("${ptData.title}"):\n${ptText}`);
    }
  }

  const usedChars = blocks.join("\n\n").length;
  const remaining = maxChars - usedChars;
  if (remaining > 600) {
    const resolvedEnTitle =
      enTitle || (await searchWikiTitle("en", primaryQuery));
    if (resolvedEnTitle) {
      const enData = await fetchWikiArticleData("en", resolvedEnTitle);
      const enText = selectRichExtract(enData.rawExtract, remaining - 80);
      if (enText) {
        blocks.push(`Wikipédia EN ("${enData.title}"):\n${enText}`);
      }
    }
  }

  return blocks.join("\n\n").slice(0, maxChars).trim();
}
