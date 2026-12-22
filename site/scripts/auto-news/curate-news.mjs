#!/usr/bin/env node
/**
 * Curadoria de Notícias Oficiais para ENEM & Vestibulares (Ômega StudyS)
 * - Busca exclusivamente em 13 fontes oficiais/jornalísticas verificadas (allowlist rígida).
 * - Usa APENAS 1 Nemotron ocioso (process.env.AI_API_KEY) — nunca toca na chave do Ômega Tutor.
 * - Validação anti-fake-news em código: URL, domínio, fonte e data são SEMPRE copiados do feed oficial.
 * - Persistência híbrida: tenta Cloudflare D1 primeiro (sem rebuild); se o token não tiver escopo D1,
 *   faz fallback automático para site/public/data/atualidades-feed.json.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");
const STATIC_FEED_PATH = path.join(REPO_ROOT, "site", "public", "data", "atualidades-feed.json");

const D1_DATABASE_ID = process.env.CLOUDFLARE_D1_DATABASE_ID || "ff2fcfe6-afe0-41d1-9246-b029ddf75e72";
const CLOUDFLARE_ACCOUNT_ID = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
const CLOUDFLARE_API_TOKEN = (process.env.CLOUDFLARE_API_TOKEN || "").trim();
const AI_API_KEY = (process.env.AI_API_KEY || "").trim();
const AI_BASE_URL = (process.env.AI_BASE_URL || "https://integrate.api.nvidia.com/v1").replace(/\/+$/, "");
const AI_MODEL = (process.env.AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b").trim();
const LIVE_NEWS_API = (process.env.LIVE_NEWS_API || "https://tudo-em-um-so-lugar.pages.dev/api/public/news?limit=3500").trim();
const BOOTSTRAP = String(process.env.NEWS_BOOTSTRAP || "false").toLowerCase() === "true";
const FORCE_RUN = String(process.env.NEWS_FORCE || "false").toLowerCase() === "true";

const VALID_AXES = new Set([
  "educacao",
  "ambiental",
  "geografico",
  "social",
  "historico",
  "saude",
]);

const ALLOWED_HOSTNAMES = new Set([
  "agenciabrasil.ebc.com.br",
  "agenciadenoticias.ibge.gov.br",
  "servicodados.ibge.gov.br",
  "www.bbc.com",
  "bbc.com",
  "feeds.bbci.co.uk",
  "news.un.org",
  "agencia.fiocruz.br",
  "www12.senado.leg.br",
  "www.camara.leg.br",
  "www.dw.com",
  "dw.com",
  "ufpr.br",
  "www.ufpr.br",
  "operobal.uel.br",
  "noticias.uem.br",
  "jornal.usp.br",
  "jornal.unicamp.br",
  "revistapesquisa.fapesp.br",
  "theconversation.com",
  "www.paho.org",
  "paho.org",
  "brasil.mongabay.com",
  "oeco.org.br",
  "www.oeco.org.br",
  "apublica.org",
  "www.apublica.org",
  "g1.globo.com",
]);

const OFFICIAL_SOURCES = [
  // Agências Oficiais & Internacionais (100% abertas)
  {
    id: "ebc-educacao",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "educacao",
    url: "https://agenciabrasil.ebc.com.br/rss/educacao/feed.xml",
  },
  {
    id: "ebc-ambiente",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "ambiental",
    url: "https://agenciabrasil.ebc.com.br/rss/meio-ambiente/feed.xml",
  },
  {
    id: "ebc-saude",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "saude",
    url: "https://agenciabrasil.ebc.com.br/rss/saude/feed.xml",
  },
  {
    id: "ebc-direitos",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "social",
    url: "https://agenciabrasil.ebc.com.br/rss/direitos-humanos/feed.xml",
  },
  {
    id: "ebc-internacional",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "geografico",
    url: "https://agenciabrasil.ebc.com.br/rss/internacional/feed.xml",
  },
  {
    id: "ebc-geral",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "historico",
    url: "https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml",
  },
  {
    id: "ebc-economia",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "geografico",
    url: "https://agenciabrasil.ebc.com.br/rss/economia/feed.xml",
  },
  {
    id: "ebc-politica",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "historico",
    url: "https://agenciabrasil.ebc.com.br/rss/politica/feed.xml",
  },
  {
    id: "ebc-justica",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "social",
    url: "https://agenciabrasil.ebc.com.br/rss/justica/feed.xml",
  },
  {
    id: "ebc-cultura",
    name: "Agência Brasil (EBC)",
    kind: "rss",
    hintAxis: "historico",
    url: "https://agenciabrasil.ebc.com.br/rss/cultura/feed.xml",
  },
  {
    id: "ibge-api",
    name: "Agência IBGE Notícias",
    kind: "ibge_json",
    hintAxis: "geografico",
    url: "https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=12",
  },
  {
    id: "onu-news",
    name: "ONU News Português",
    kind: "rss",
    hintAxis: "ambiental",
    url: "https://news.un.org/feed/subscribe/pt/news/all/rss.xml",
  },
  {
    id: "opas-oms",
    name: "OPAS / OMS Brasil",
    kind: "rss",
    hintAxis: "saude",
    url: "https://www.paho.org/pt/rss.xml",
  },
  {
    id: "fiocruz",
    name: "Agência Fiocruz",
    kind: "rss",
    hintAxis: "saude",
    url: "https://agencia.fiocruz.br/rss.xml",
  },
  {
    id: "senado",
    name: "Agência Senado",
    kind: "rss",
    hintAxis: "historico",
    url: "https://www12.senado.leg.br/noticias/feed/todasnoticias/RSS",
  },
  {
    id: "camara",
    name: "Agência Câmara",
    kind: "rss",
    hintAxis: "social",
    url: "https://www.camara.leg.br/noticias/rss/ultimas-noticias",
  },
  // Universidades Públicas (PR & Brasil) + Divulgação Científica (100% abertas)
  {
    id: "ufpr",
    name: "UFPR Notícias",
    kind: "rss",
    hintAxis: "educacao",
    url: "https://ufpr.br/feed/",
  },
  {
    id: "uel-perobal",
    name: "O Perobal (UEL)",
    kind: "rss",
    hintAxis: "educacao",
    url: "https://operobal.uel.br/feed/",
  },
  {
    id: "uem-asc",
    name: "UEM Notícias",
    kind: "rss",
    hintAxis: "educacao",
    url: "https://noticias.uem.br/index.php?format=feed&type=rss",
  },
  {
    id: "jornal-usp",
    name: "Jornal da USP",
    kind: "rss",
    hintAxis: "saude",
    url: "https://jornal.usp.br/feed/",
  },
  {
    id: "jornal-unicamp",
    name: "Jornal da Unicamp",
    kind: "rss",
    hintAxis: "educacao",
    url: "https://jornal.unicamp.br/feed/",
  },
  {
    id: "pesquisa-fapesp",
    name: "Pesquisa FAPESP",
    kind: "rss",
    hintAxis: "saude",
    url: "https://revistapesquisa.fapesp.br/feed/",
  },
  {
    id: "the-conversation",
    name: "The Conversation Brasil",
    kind: "rss",
    hintAxis: "social",
    url: "https://theconversation.com/br/articles.atom",
  },
  // Jornalismo Socioambiental, Investigativo & Aberto (0 paywall)
  {
    id: "mongabay",
    name: "Mongabay Brasil",
    kind: "rss",
    hintAxis: "ambiental",
    url: "https://brasil.mongabay.com/feed/",
  },
  {
    id: "oeco",
    name: "((o))eco",
    kind: "rss",
    hintAxis: "ambiental",
    url: "https://oeco.org.br/feed/",
  },
  {
    id: "agencia-publica",
    name: "Agência Pública",
    kind: "rss",
    hintAxis: "social",
    url: "https://apublica.org/feed/",
  },
  {
    id: "bbc-brasil",
    name: "BBC News Brasil",
    kind: "rss",
    hintAxis: "geografico",
    url: "https://feeds.bbci.co.uk/portuguese/rss.xml",
  },
  {
    id: "dw-brasil",
    name: "DW Brasil",
    kind: "rss",
    hintAxis: "geografico",
    url: "https://rss.dw.com/rdf/rss-br-all",
  },
  {
    id: "g1-educacao",
    name: "G1 Educação",
    kind: "rss",
    hintAxis: "educacao",
    url: "https://g1.globo.com/rss/g1/educacao/",
  },
  {
    id: "g1-natureza",
    name: "G1 Meio Ambiente",
    kind: "rss",
    hintAxis: "ambiental",
    url: "https://g1.globo.com/rss/g1/natureza/",
  },
  {
    id: "g1-ciencia-saude",
    name: "G1 Ciência e Saúde",
    kind: "rss",
    hintAxis: "saude",
    url: "https://g1.globo.com/rss/g1/ciencia-e-saude/",
  },
  {
    id: "g1-mundo",
    name: "G1 Mundo",
    kind: "rss",
    hintAxis: "geografico",
    url: "https://g1.globo.com/rss/g1/mundo/",
  },
  {
    id: "g1-economia",
    name: "G1 Economia",
    kind: "rss",
    hintAxis: "geografico",
    url: "https://g1.globo.com/rss/g1/economia/",
  },
];

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    });
}

function stripTags(str) {
  return decodeHtmlEntities(str)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block, tagNames) {
  for (const tag of tagNames) {
    const rx = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
    const m = block.match(rx);
    if (m && m[1]) return m[1].trim();
  }
  return "";
}

function extractAtomLink(block) {
  const alt1 = block.match(/<link\b[^>]*\brel=["']alternate["'][^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i);
  if (alt1 && alt1[1]) return decodeHtmlEntities(alt1[1]).trim();
  const alt2 = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\brel=["']alternate["'][^>]*\/?>/i);
  if (alt2 && alt2[1]) return decodeHtmlEntities(alt2[1]).trim();
  const m = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i);
  if (m && m[1]) return decodeHtmlEntities(m[1]).trim();
  return stripTags(extractTag(block, ["link", "guid"]));
}

function canonicalizeUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!ALLOWED_HOSTNAMES.has(u.hostname.toLowerCase())) return null;
    u.hash = "";
    for (const p of Array.from(u.searchParams.keys())) {
      if (/^utm_|^fbclid$|^gclid$|^at_medium$|^at_campaign$/i.test(p)) {
        u.searchParams.delete(p);
      }
    }
    return {
      url: u.toString(),
      hostname: u.hostname.toLowerCase(),
    };
  } catch {
    return null;
  }
}

function hashUrl(url) {
  return crypto.createHash("sha256").update(url).digest("hex").slice(0, 24);
}

function toBrtDateKey(isoUtc) {
  const d = new Date(isoUtc);
  if (!Number.isFinite(d.getTime())) return new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  return new Date(d.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

function parseDateSafe(rawDate) {
  if (!rawDate) return null;
  const s = String(rawDate).trim();
  // IBGE format: "DD/MM/YYYY HH:mm:ss" (BRT -03:00)
  const brMatch = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (brMatch) {
    const [, dd, mm, yyyy, hh = "12", min = "00", sec = "00"] = brMatch;
    const d = new Date(`${yyyy}-${mm}-${dd}T${hh}:${min}:${sec}-03:00`);
    if (Number.isFinite(d.getTime())) return d.toISOString();
  }
  const d = new Date(s);
  if (Number.isFinite(d.getTime())) return d.toISOString();
  return null;
}

function parseRssXml(xml, source) {
  const out = [];
  const blocks = [
    ...(xml.match(/<item\b[\s\S]*?<\/item>/gi) || []),
    ...(xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || []),
  ];

  const cutoffMs = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const futureCutoffMs = Date.now() + 24 * 60 * 60 * 1000;

  for (const block of blocks.slice(0, 15)) {
    const title = stripTags(extractTag(block, ["title"]));
    const rawLink = extractAtomLink(block);
    const canon = canonicalizeUrl(rawLink);
    if (!title || title.length < 18 || !canon) continue;

    const rawDesc = extractTag(block, ["description", "summary", "content:encoded", "content"]);
    const excerpt = stripTags(rawDesc).slice(0, 440);

    const rawDate = extractTag(block, ["pubDate", "dc:date", "published", "updated"]);
    const publishedAt = parseDateSafe(rawDate) || new Date().toISOString();
    const ts = Date.parse(publishedAt);
    if (!Number.isFinite(ts) || ts < cutoffMs || ts > futureCutoffMs) continue;

    out.push({
      id: hashUrl(canon.url),
      sourceName: source.name,
      sourceDomain: canon.hostname,
      sourceUrl: canon.url,
      hintAxis: source.hintAxis,
      title: title.slice(0, 180),
      excerpt: excerpt || title,
      publishedAt,
      publishedDate: toBrtDateKey(publishedAt),
    });
  }

  return out;
}

function parseIbgeJson(jsonData, source) {
  const out = [];
  const items = Array.isArray(jsonData?.items) ? jsonData.items : [];
  const cutoffMs = Date.now() - 30 * 24 * 60 * 60 * 1000;

  for (const it of items.slice(0, 12)) {
    const title = stripTags(it.titulo || "");
    const rawLink = String(it.link || "").trim();
    const fullLink = rawLink.startsWith("http")
      ? rawLink
      : `https://agenciadenoticias.ibge.gov.br/${rawLink.replace(/^\/+/, "")}`;
    const canon = canonicalizeUrl(fullLink);
    if (!title || title.length < 18 || !canon) continue;

    const publishedAt = parseDateSafe(it.data_publicacao) || new Date().toISOString();
    const ts = Date.parse(publishedAt);
    if (!Number.isFinite(ts) || ts < cutoffMs) continue;

    out.push({
      id: hashUrl(canon.url),
      sourceName: source.name,
      sourceDomain: canon.hostname,
      sourceUrl: canon.url,
      hintAxis: source.hintAxis,
      title: title.slice(0, 180),
      excerpt: stripTags(it.introducao || "").slice(0, 440) || title,
      publishedAt,
      publishedDate: toBrtDateKey(publishedAt),
    });
  }

  return out;
}

async function fetchOfficialFeed(source) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 OmegaStudyS-OfficialNewsCurator/1.0 (+https://tudo-em-um-so-lugar.pages.dev)",
        Accept: source.kind === "ibge_json" ? "application/json" : "application/rss+xml, application/xml, text/xml, */*",
      },
    });
    if (!res.ok) {
      return { ok: false, source: source.id, status: res.status, items: [] };
    }
    if (source.kind === "ibge_json") {
      const json = await res.json();
      return { ok: true, source: source.id, status: res.status, items: parseIbgeJson(json, source) };
    }
    const xml = await res.text();
    return { ok: true, source: source.id, status: res.status, items: parseRssXml(xml, source) };
  } catch (err) {
    return { ok: false, source: source.id, status: 0, error: err?.message || "fetch_error", items: [] };
  } finally {
    clearTimeout(timeout);
  }
}

/* ============================================================================
   CLOUDFLARE D1 REST API CLIENT (PRIMARY STORAGE)
   ============================================================================ */

async function d1Query(sql, params = []) {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
    return { ok: false, status: 0, error: "missing_cloudflare_credentials" };
  }
  const url = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${D1_DATABASE_ID}/query`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql, params }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) {
    return {
      ok: false,
      status: res.status,
      error: data?.errors?.[0]?.message || `HTTP ${res.status}`,
    };
  }
  return {
    ok: true,
    status: res.status,
    results: data.result?.[0]?.results || [],
  };
}

async function ensureD1NewsSchema() {
  const r1 = await d1Query(
    `CREATE TABLE IF NOT EXISTS curated_news (
      url_hash TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      repertory_tip TEXT NOT NULL,
      axis TEXT NOT NULL,
      secondary_axes_json TEXT NOT NULL DEFAULT '[]',
      topics_json TEXT NOT NULL DEFAULT '[]',
      subjects_json TEXT NOT NULL DEFAULT '[]',
      source_name TEXT NOT NULL,
      source_domain TEXT NOT NULL,
      source_url TEXT NOT NULL,
      published_at TEXT NOT NULL,
      published_date TEXT NOT NULL,
      curated_at TEXT NOT NULL,
      relevance_score INTEGER NOT NULL DEFAULT 4
    )`,
  );
  if (!r1.ok) return r1;

  await d1Query(`CREATE INDEX IF NOT EXISTS idx_curated_news_published ON curated_news (published_at DESC)`);
  await d1Query(`CREATE INDEX IF NOT EXISTS idx_curated_news_axis_published ON curated_news (axis, published_at DESC)`);
  await d1Query(
    `CREATE TABLE IF NOT EXISTS news_sync_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      checked_at TEXT NOT NULL,
      sources_checked INTEGER NOT NULL,
      candidates_found INTEGER NOT NULL,
      items_added INTEGER NOT NULL,
      status TEXT NOT NULL,
      error_note TEXT
    )`,
  );
  return { ok: true };
}

function readStaticFeed() {
  try {
    if (!fs.existsSync(STATIC_FEED_PATH)) return { items: [], syncRuns: [], updatedAt: null };
    const parsed = JSON.parse(fs.readFileSync(STATIC_FEED_PATH, "utf8"));
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      syncRuns: Array.isArray(parsed.syncRuns) ? parsed.syncRuns : [],
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return { items: [], syncRuns: [], updatedAt: null };
  }
}

function writeGithubOutput(key, value) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) return;
  try {
    fs.appendFileSync(outPath, `${key}=${value}\n`, "utf8");
  } catch {
    // ignore outside GitHub Actions
  }
}

/* ============================================================================
   1 IDLE NEMOTRON CURATOR (STRICT VERBATIM GROUNDING)
   ============================================================================ */

async function curateWithNemotron(candidates) {
  if (!AI_API_KEY) {
    throw new Error("AI_API_KEY não configurada para o curador de notícias.");
  }

  const candidatePromptBlock = candidates
    .map(
      (c, idx) =>
        `[C${idx + 1}] Fonte: ${c.sourceName} | Data: ${c.publishedDate} | Sugestão de eixo: ${c.hintAxis}\nTítulo oficial: ${c.title}\nResumo oficial: ${c.excerpt}`,
    )
    .join("\n\n");

  const systemPrompt = [
    "Você é o Curador Editorial Oficial de Atualidades & Repertório para ENEM, FUVEST, UNICAMP, UFPR, UEL e UEM do portal Ômega StudyS.",
    "REGRAS INEGOCIÁVEIS ANTI-FAKE-NEWS:",
    "1. Você recebe APENAS notícias reais capturadas agora de 33 feeds oficiais, universitários, científicos e jornalísticos abertos (Agência Brasil/EBC, IBGE, ONU News, OPAS/OMS, Fiocruz, Senado, Câmara, UFPR, UEL, UEM, Jornal da USP, Jornal da Unicamp, Pesquisa FAPESP, The Conversation Brasil, Mongabay Brasil, ((o))eco, Agência Pública, BBC Brasil, DW Brasil e G1).",
    "2. NUNCA invente dados, porcentagens, datas ou fatos que não estejam no título/resumo oficial fornecido.",
    "3. REJEITE qualquer item fútil, administrativo interno ou sem valor de prova: resultados esportivos, celebridades, loterias, trânsito local, crime comum sem recorte estrutural, entretenimento ou avisos burocráticos internos de universidade (ex.: férias de servidores, licitação, horário de biblioteca, solenidade interna sem pesquisa).",
    "4. SELECIONE apenas notícias relevantes para provas de Ensino Médio, Redação ENEM e vestibulares (pesquisa científica, políticas públicas, meio ambiente, geopolítica, economia, dados sociais, saúde pública, educação e tecnologia), buscando equilíbrio entre as fontes e os 6 eixos de repertório:",
    '   - "educacao" (Educação, ENEM, escolas, tecnologia educacional, ciência escolar)',
    '   - "ambiental" (Clima, Amazônia, biomas, energia limpa, desastres ambientais, sustentabilidade)',
    '   - "geografico" (Geopolítica, urbanização, dados IBGE, demografia, economia global, migrações)',
    '   - "social" (Desigualdade, direitos humanos, trabalho, renda, inclusão, cidadania)',
    '   - "historico" (Democracia, legislação, marcos históricos, patrimônio cultural, relações internacionais)',
    '   - "saude" (Saúde pública, SUS, vacinação, epidemiologia, pesquisa Fiocruz/OMS, saúde mental)',
    "5. Para cada notícia selecionada, retorne EXATAMENTE o seu `cid` (ex.: \"C1\") e produza em português brasileiro:",
    "   - `title`: título jornalístico claro e 100% fiel ao fato oficial (máx. 130 caracteres).",
    "   - `summary`: resumo factual objetivo em 2 a 3 frases curtas, estritamente fiel à fonte oficial.",
    "   - `repertoryTip`: 1 a 2 frases práticas explicando como citar este fato como repertório sociocultural na Redação ENEM, UFPR, UEL ou UEM.",
    "   - `axis`: eixo principal (exatamente um dos 6 IDs acima).",
    "   - `secondaryAxes`: 0 a 2 eixos secundários válidos (diferentes do principal).",
    "   - `topics`: 2 a 4 tópicos curtos padronizados (ex.: [\"Mudanças Climáticas\", \"Amazônia\", \"Energia Limpa\"]).",
    "   - `subjects`: 1 a 3 matérias escolares ligadas (ex.: [\"Geografia\", \"Biologia\", \"Redação\"]).",
    "   - `relevanceScore`: inteiro de 3 a 5 (selecione apenas itens com relevância >= 3).",
    'RESPONDA EXCLUSIVAMENTE COM JSON VÁLIDO no formato: {"selected":[{...}]}',
  ].join("\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 110000);

  try {
    const res = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.15,
        max_tokens: 5500,
        response_format: { type: "json_object" },
        chat_template_kwargs: { enable_thinking: false },
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Analise estas ${candidates.length} notícias oficiais recém-capturadas e devolva o JSON com as mais relevantes para ENEM e vestibulares (buscando equilíbrio entre os 6 eixos):\n\n${candidatePromptBlock}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      const errTxt = await res.text().catch(() => "");
      throw new Error(`Nemotron HTTP ${res.status}: ${errTxt.slice(0, 220)}`);
    }

    const payload = await res.json();
    const rawContent = String(payload?.choices?.[0]?.message?.content || "")
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const firstBrace = rawContent.indexOf("{");
    const lastBrace = rawContent.lastIndexOf("}");
    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error("Resposta do curador não conteve objeto JSON.");
    }

    const parsed = JSON.parse(rawContent.slice(firstBrace, lastBrace + 1));
    const list = Array.isArray(parsed?.selected) ? parsed.selected : [];

    // Hard anti-hallucination verification: bind every item strictly to a real fetched candidate
    const candidateByCid = new Map(candidates.map((c, idx) => [`C${idx + 1}`, c]));
    const curatedAt = new Date().toISOString();
    const verified = [];
    const usedIds = new Set();

    for (const raw of list) {
      const cid = String(raw?.cid || "").trim().toUpperCase();
      const cand = candidateByCid.get(cid);
      if (!cand || usedIds.has(cand.id)) continue;

      // Double-check allowlisted hostname
      const canon = canonicalizeUrl(cand.sourceUrl);
      if (!canon) continue;

      const axis = String(raw?.axis || "").trim().toLowerCase();
      if (!VALID_AXES.has(axis)) continue;

      const score = Number(raw?.relevanceScore);
      if (!Number.isFinite(score) || score < 3) continue;

      const title = stripTags(raw?.title || cand.title).slice(0, 150);
      const summary = stripTags(raw?.summary || "").slice(0, 520);
      const repertoryTip = stripTags(raw?.repertoryTip || "").slice(0, 420);
      if (title.length < 15 || summary.length < 35 || repertoryTip.length < 25) continue;

      const secondaryAxes = Array.isArray(raw?.secondaryAxes)
        ? Array.from(
            new Set(
              raw.secondaryAxes
                .map((x) => String(x || "").trim().toLowerCase())
                .filter((x) => VALID_AXES.has(x) && x !== axis),
            ),
          ).slice(0, 2)
        : [];

      const topics = Array.isArray(raw?.topics)
        ? Array.from(
            new Set(
              raw.topics
                .map((t) => stripTags(t).slice(0, 36))
                .filter((t) => t.length >= 2),
            ),
          ).slice(0, 4)
        : [];

      const subjects = Array.isArray(raw?.subjects)
        ? Array.from(
            new Set(
              raw.subjects
                .map((s) => stripTags(s).slice(0, 28))
                .filter((s) => s.length >= 2),
            ),
          ).slice(0, 4)
        : ["Redação"];

      usedIds.add(cand.id);
      verified.push({
        id: cand.id,
        title,
        summary,
        repertoryTip,
        axis,
        secondaryAxes,
        topics: topics.length > 0 ? topics : ["Atualidades"],
        subjects: subjects.length > 0 ? subjects : ["Redação"],
        // ALWAYS overwritten from the verified official feed candidate:
        sourceName: cand.sourceName,
        sourceDomain: canon.hostname,
        sourceUrl: canon.url,
        publishedAt: cand.publishedAt,
        publishedDate: cand.publishedDate,
        curatedAt,
        relevanceScore: Math.min(5, Math.max(3, Math.round(score))),
      });
    }

    return verified;
  } finally {
    clearTimeout(timeout);
  }
}

function selectBalancedCandidates(allFresh, maxCount) {
  // Interleave fairly by sourceName so all 19+ free agencies & universities get representation
  const bySource = new Map();
  for (const item of allFresh) {
    const key = item.sourceName;
    if (!bySource.has(key)) bySource.set(key, []);
    bySource.get(key).push(item);
  }
  for (const list of bySource.values()) {
    list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }

  const picked = [];
  const seenUrl = new Set();
  const seenTitleNorm = new Set();
  let round = 0;

  while (picked.length < maxCount && round < 8) {
    let addedInRound = 0;
    for (const list of bySource.values()) {
      if (picked.length >= maxCount) break;
      const item = list[round];
      if (!item) continue;
      const normTitle = item.title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 48);
      if (seenUrl.has(item.id) || seenTitleNorm.has(normTitle)) continue;
      seenUrl.add(item.id);
      seenTitleNorm.add(normTitle);
      picked.push(item);
      addedInRound++;
    }
    if (addedInRound === 0) break;
    round++;
  }

  return picked;
}

async function main() {
  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();
  console.log(`[auto-news] Iniciando checagem oficial (${checkedAt}) · modelo=${AI_MODEL} · bootstrap=${BOOTSTRAP} · force=${FORCE_RUN}`);

  const staticFeed = readStaticFeed();

  // 0. Check live Admin panel configuration (enabled, intervalMinutes, maxCandidatesPerCycle)
  let curatorConfig = { enabled: true, intervalMinutes: 30, maxCandidatesPerCycle: 18 };
  let liveLastCheckedAt = null;
  const existingIds = new Set();

  for (const item of staticFeed.items) {
    if (item?.id) existingIds.add(String(item.id));
  }

  if (LIVE_NEWS_API) {
    try {
      const cfgUrl = LIVE_NEWS_API.includes("?")
        ? `${LIVE_NEWS_API}&_t=${Date.now()}`
        : `${LIVE_NEWS_API}?_t=${Date.now()}`;
      const liveRes = await fetch(cfgUrl, {
        headers: { Accept: "application/json", "Cache-Control": "no-cache" },
      });
      if (liveRes.ok) {
        const liveData = await liveRes.json();
        if (liveData?.curatorConfig && typeof liveData.curatorConfig === "object") {
          curatorConfig = {
            enabled: liveData.curatorConfig.enabled !== false,
            intervalMinutes: Math.min(240, Math.max(15, Number(liveData.curatorConfig.intervalMinutes) || 30)),
            maxCandidatesPerCycle: Math.min(36, Math.max(6, Number(liveData.curatorConfig.maxCandidatesPerCycle) || 18)),
          };
        }
        if (liveData?.lastSync?.checkedAt) {
          liveLastCheckedAt = String(liveData.lastSync.checkedAt);
        }
        for (const it of liveData?.items || []) {
          if (it?.id) existingIds.add(String(it.id));
        }
      }
    } catch {
      // keep safe defaults if portal edge is momentarily unreachable
    }
  }

  if (!curatorConfig.enabled && !BOOTSTRAP && !FORCE_RUN) {
    console.log("[auto-news] Curadoria pausada pelo painel /admin/. Saindo sem alterações.");
    writeGithubOutput("storage_mode", "paused");
    writeGithubOutput("items_added", "0");
    writeGithubOutput("needs_static_deploy", "false");
    return;
  }

  // Cooldown guard so 15-min Cloudflare cron runs execute news curation every ~intervalMinutes (default 30 min)
  if (!BOOTSTRAP && !FORCE_RUN) {
    const lastTs = Math.max(
      Date.parse(staticFeed.updatedAt || "") || 0,
      Date.parse(liveLastCheckedAt || "") || 0,
    );
    if (lastTs > 0) {
      const elapsedMin = (Date.now() - lastTs) / 60000;
      const minGap = Math.max(10, curatorConfig.intervalMinutes - 2);
      if (elapsedMin < minGap) {
        console.log(
          `[auto-news] Cooldown ativo (${elapsedMin.toFixed(1)}/${curatorConfig.intervalMinutes} min desde última checagem). Pulando ciclo.`,
        );
        writeGithubOutput("storage_mode", "cooldown");
        writeGithubOutput("items_added", "0");
        writeGithubOutput("needs_static_deploy", "false");
        return;
      }
    }
  }

  // 1. Check D1 availability & load existing URL hashes
  let d1Available = false;

  const schemaCheck = await ensureD1NewsSchema();
  if (schemaCheck.ok) {
    d1Available = true;
    const existingRes = await d1Query(`SELECT url_hash FROM curated_news ORDER BY published_at DESC LIMIT 3500`);
    if (existingRes.ok) {
      for (const row of existingRes.results) {
        if (row?.url_hash) existingIds.add(String(row.url_hash));
      }
    }
    console.log(`[auto-news] D1 disponível (${existingIds.size} notícias já catalogadas).`);
  } else {
    console.log(`[auto-news] D1 API indisponível (${schemaCheck.error}). Usando fallback estático.`);
  }

  // 2. Fetch all 33 official & open verified feeds in parallel
  const feedResults = await Promise.all(OFFICIAL_SOURCES.map(fetchOfficialFeed));
  const okFeeds = feedResults.filter((r) => r.ok);
  const failedFeeds = feedResults.filter((r) => !r.ok);

  console.log(
    `[auto-news] Fontes oficiais: ${okFeeds.length}/${OFFICIAL_SOURCES.length} OK` +
      (failedFeeds.length > 0
        ? ` | Falhas: ${failedFeeds.map((f) => `${f.source}(${f.status || f.error})`).join(", ")}`
        : ""),
  );

  const allRaw = okFeeds.flatMap((r) => r.items);
  const unseen = allRaw.filter((item) => !existingIds.has(item.id));

  console.log(`[auto-news] Total capturado=${allRaw.length} | Inéditos=${unseen.length}`);

  const batchLimit = BOOTSTRAP || existingIds.size < 25 ? 36 : curatorConfig.maxCandidatesPerCycle;
  const candidates = selectBalancedCandidates(unseen, batchLimit);

  let curatedItems = [];
  let status = "ok";
  let errorNote = null;

  if (candidates.length > 0) {
    try {
      curatedItems = await curateWithNemotron(candidates);
      console.log(`[auto-news] Nemotron aprovou e verificou ${curatedItems.length}/${candidates.length} notícias.`);
    } catch (err) {
      status = "ai_error";
      errorNote = String(err?.message || err).slice(0, 240);
      console.error(`[auto-news] Erro na curadoria IA: ${errorNote}`);
    }
  } else {
    console.log("[auto-news] Nenhuma notícia inédita neste ciclo de 30 min.");
  }

  // 3. Persist results (D1 primary OR static JSON fallback)
  let itemsAdded = 0;

  if (d1Available) {
    for (const item of curatedItems) {
      const ins = await d1Query(
        `INSERT OR IGNORE INTO curated_news (
          url_hash, title, summary, repertory_tip, axis, secondary_axes_json,
          topics_json, subjects_json, source_name, source_domain, source_url,
          published_at, published_date, curated_at, relevance_score
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.title,
          item.summary,
          item.repertoryTip,
          item.axis,
          JSON.stringify(item.secondaryAxes),
          JSON.stringify(item.topics),
          JSON.stringify(item.subjects),
          item.sourceName,
          item.sourceDomain,
          item.sourceUrl,
          item.publishedAt,
          item.publishedDate,
          item.curatedAt,
          item.relevanceScore,
        ],
      );
      if (ins.ok) itemsAdded++;
    }

    await d1Query(
      `INSERT INTO news_sync_runs (checked_at, sources_checked, candidates_found, items_added, status, error_note)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [checkedAt, okFeeds.length, candidates.length, itemsAdded, status, errorNote],
    );

    // Keep D1 lean: retain newest 3500 curated official articles (last ~90 days)
    await d1Query(
      `DELETE FROM curated_news WHERE url_hash NOT IN (
        SELECT url_hash FROM curated_news ORDER BY published_at DESC LIMIT 3500
      )`,
    );

    console.log(
      `STORAGE_MODE=d1 ITEMS_ADDED=${itemsAdded} SOURCES_OK=${okFeeds.length}/${OFFICIAL_SOURCES.length} ELAPSED_MS=${Date.now() - startedAt}`,
    );
    writeGithubOutput("storage_mode", "d1");
    writeGithubOutput("items_added", String(itemsAdded));
    writeGithubOutput("needs_static_deploy", "false");
  } else {
    const mergedMap = new Map();
    for (const prev of staticFeed.items) {
      if (prev?.id) mergedMap.set(prev.id, prev);
    }
    for (const item of curatedItems) {
      if (!mergedMap.has(item.id)) {
        mergedMap.set(item.id, item);
        itemsAdded++;
      }
    }

    const cutoff90dMs = Date.now() - 90 * 24 * 60 * 60 * 1000;
    const mergedItems = Array.from(mergedMap.values())
      .filter((it) => {
        const ts = Date.parse(it?.publishedAt || "");
        return !Number.isFinite(ts) || ts >= cutoff90dMs;
      })
      .sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""))
      .slice(0, 3500);

    const nextRun = {
      id: (staticFeed.syncRuns[0]?.id || 0) + 1,
      checkedAt,
      sourcesChecked: okFeeds.length,
      candidatesFound: candidates.length,
      itemsAdded,
      status,
      storageMode: "static_fallback",
    };

    const nextPayload = {
      items: mergedItems,
      syncRuns: [nextRun, ...staticFeed.syncRuns].slice(0, 20),
      updatedAt: checkedAt,
    };

    fs.mkdirSync(path.dirname(STATIC_FEED_PATH), { recursive: true });
    fs.writeFileSync(STATIC_FEED_PATH, `${JSON.stringify(nextPayload, null, 2)}\n`, "utf8");

    const needsDeploy = true;
    console.log(
      `STORAGE_MODE=static_fallback ITEMS_ADDED=${itemsAdded} TOTAL_STORED=${mergedItems.length} SOURCES_OK=${okFeeds.length}/${OFFICIAL_SOURCES.length} ELAPSED_MS=${Date.now() - startedAt}`,
    );
    writeGithubOutput("storage_mode", "static_fallback");
    writeGithubOutput("items_added", String(itemsAdded));
    writeGithubOutput("needs_static_deploy", needsDeploy ? "true" : "false");
  }

  if (status !== "ok" && curatedItems.length === 0 && okFeeds.length < 4) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[auto-news] Falha fatal:", err);
  process.exit(1);
});
