import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  buildExistingInventory,
  sanitizeMarkdown,
  validateNewPage,
} from "./validate-lesson.mjs";
import {
  fetchWikipediaForChapter,
  fetchWikipediaTopicOverview,
} from "./wikipedia-deep.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, "..", "..");
const TOPICS_ROOT = path.join(SITE_ROOT, "lib", "topics");
const STATE_FILE = path.join(__dirname, "state.json");
const SOURCES_FILE = path.join(__dirname, "sources.json");
const MEMORY_FILE = path.join(__dirname, "editorial-memory.md");
const ENCYCLOPEDIA_MEMORY_FILE = path.join(__dirname, "encyclopedia-memory.md");
const SITE_LOGS_FILE = path.join(SITE_ROOT, "lib", "auto-enrich-logs.json");

/**
 * Ordem estrita matéria por matéria (termina 100% de Biologia antes de passar
 * para a próxima, e assim por diante).
 * EXCLUÍDAS por orientação do usuário: Inglês, Espanhol, Matemática Financeira
 * e Projeto de Vida.
 */
const TARGET_SUBJECT_DIRS = [
  { dir: "biology-content", subject: "Biologia", areaId: "naturezas", subjectSlug: "biologia", order: 1 },
  { dir: "geography-content", subject: "Geografia", areaId: "humanas", subjectSlug: "geografia", order: 2 },
  { dir: "history-content", subject: "História", areaId: "humanas", subjectSlug: "historia", order: 3 },
  { dir: "sociology-content", subject: "Sociologia", areaId: "humanas", subjectSlug: "sociologia", order: 4 },
  { dir: "chemistry-content", subject: "Química", areaId: "naturezas", subjectSlug: "quimica", order: 5 },
  { dir: "physics-content", subject: "Física", areaId: "naturezas", subjectSlug: "fisica", order: 6 },
  { dir: "philosophy-content", subject: "Filosofia", areaId: "humanas", subjectSlug: "filosofia", order: 7 },
  { dir: "art-content", subject: "Artes", areaId: "outros", subjectSlug: "artes", order: 8 },
  { dir: "math-content", subject: "Matemática", areaId: "exatas", subjectSlug: "matematica", order: 9 },
  { dir: "geometry-content", subject: "Geometria", areaId: "exatas", subjectSlug: "geometria", order: 10 },
  { dir: "statistics-content", subject: "Estatística", areaId: "exatas", subjectSlug: "estatistica", order: 11 },
  { dir: "portuguese-content", subject: "Português", areaId: "outros", subjectSlug: "portugues", order: 12 },
  { dir: "literature-content", subject: "Literatura", areaId: "outros", subjectSlug: "literatura", order: 13 },
  { dir: "redacao-content", subject: "Redação", areaId: "outros", subjectSlug: "redacao", order: 14 },
  { dir: "physical-education-content", subject: "Educação Física", areaId: "outros", subjectSlug: "educacao-fisica", order: 15 },
];

const EXCLUDED_SLUGS = new Set(["banco-de-repertorios", "foundation"]);

// Pausa obrigatória entre chamadas à NVIDIA NIM no Modo Enciclopédia (anti-429)
const ANTI_429_PACING_MS = 40000;
const PHASE2_CHAPTERS_PER_LESSON = 3;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadPromptFile(filePath) {
  return fs.readFileSync(filePath, "utf8").trim();
}

function loadSourcesCount() {
  const raw = JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8"));
  const seen = new Set();
  for (const items of Object.values(raw.categories || {})) {
    for (const item of items) {
      const norm = String(item.url || "").replace(/\/+$/, "").toLowerCase();
      if (norm) seen.add(norm);
    }
  }
  return seen.size;
}

function parseLessonTsFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const match = raw.match(/export\s+default\s+([\s\S]*?);?\s*$/);
  if (!match) {
    throw new Error(`Formato não reconhecido (sem export default) em ${filePath}`);
  }
  const obj = vm.runInNewContext(`(${match[1]})`);
  if (!obj || !Array.isArray(obj.pages) || typeof obj.credits !== "string") {
    throw new Error(`Objeto inválido (pages/credits ausentes) em ${filePath}`);
  }
  return obj;
}

function serializeLessonTsFile(lesson) {
  const escapedPages = lesson.pages.map((p) => JSON.stringify(p));
  return `export default {\n  credits: ${JSON.stringify(lesson.credits)},\n  pages: [\n    ${escapedPages.join(",\n    ")},\n  ],\n};\n`;
}

function loadState() {
  if (!fs.existsSync(STATE_FILE)) {
    return { phase: 1, enriched: {}, phase2Enriched: {}, lastRunAt: null };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    return {
      phase: parsed.phase ?? 1,
      enriched: parsed.enriched ?? {},
      phase2Enriched: parsed.phase2Enriched ?? {},
      lastRunAt: parsed.lastRunAt ?? null,
    };
  } catch {
    return { phase: 1, enriched: {}, phase2Enriched: {}, lastRunAt: null };
  }
}

function saveState(state) {
  fs.writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

function discoverAllTargets(filterSubject, filterSlug) {
  const all = [];
  for (const entry of TARGET_SUBJECT_DIRS) {
    if (
      filterSubject &&
      entry.subject.toLowerCase() !== filterSubject.toLowerCase() &&
      entry.dir.toLowerCase() !== filterSubject.toLowerCase() &&
      entry.subjectSlug.toLowerCase() !== filterSubject.toLowerCase()
    ) {
      continue;
    }

    const fullDir = path.join(TOPICS_ROOT, entry.dir);
    if (!fs.existsSync(fullDir)) continue;

    for (const file of fs.readdirSync(fullDir)) {
      if (!file.endsWith(".ts")) continue;
      const slug = file.replace(/\.ts$/, "");
      if (EXCLUDED_SLUGS.has(slug)) continue;
      if (filterSlug && slug.toLowerCase() !== filterSlug.toLowerCase()) continue;

      const filePath = path.join(fullDir, file);
      try {
        const lesson = parseLessonTsFile(filePath);
        const totalChars = lesson.pages.reduce((sum, p) => sum + p.length, 0);
        all.push({
          key: `${entry.dir}/${slug}`,
          slug,
          subject: entry.subject,
          areaId: entry.areaId,
          subjectSlug: entry.subjectSlug,
          dir: entry.dir,
          order: entry.order,
          filePath,
          totalChars,
          pageCount: lesson.pages.length,
          alreadyPhase1ByMarker: lesson.pages.some((p) =>
            /##\s+(?:Curiosidades e descobertas|Classificações, grupos e aprofundamento)/i.test(p),
          ),
        });
      } catch {
        // Ignora arquivos fora do padrão simples sem quebrar o robô
      }
    }
  }

  // Ordem estrita: conclui 100% de cada matéria antes de avançar para a próxima
  all.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  return all;
}

function discoverPhase1Queue(state, filterSubject, filterSlug) {
  return discoverAllTargets(filterSubject, filterSlug).filter(
    (item) => !state.enriched[item.key] && !item.alreadyPhase1ByMarker,
  );
}

function discoverPhase2Queue(state, filterSubject, filterSlug) {
  return discoverAllTargets(filterSubject, filterSlug).filter(
    (item) =>
      (Boolean(state.enriched[item.key]) || item.alreadyPhase1ByMarker) &&
      !state.phase2Enriched[item.key],
  );
}

/**
 * Chamada OpenAI-compatível blindada contra 429 (rate limit) e 5xx:
 * backoff exponencial progressivo respeitando Retry-After.
 */
async function callChatCompletion({
  baseUrl,
  apiKey,
  model,
  systemPrompt,
  userPrompt,
  temperature = 0.3,
  maxTokens = 12288,
}) {
  const endpoint = `${baseUrl.replace(/\/$/, "")}/chat/completions`;
  const delays = [25000, 55000, 95000];
  let lastError = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: maxTokens,
        chat_template_kwargs: { enable_thinking: false },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const choice = data?.choices?.[0];
      const content = choice?.message?.content;
      if (!content || typeof content !== "string") {
        throw new Error(
          `A API retornou resposta vazia ou sem message.content (finish_reason=${choice?.finish_reason ?? "desconhecido"}).`,
        );
      }
      return content;
    }

    const body = await res.text().catch(() => "");
    lastError = new Error(`Erro HTTP ${res.status} da API de IA: ${body.slice(0, 300)}`);

    if ((res.status === 429 || res.status >= 502) && attempt < delays.length) {
      const retryAfterSec = Number(res.headers.get("retry-after"));
      const waitMs =
        Number.isFinite(retryAfterSec) && retryAfterSec > 0
          ? Math.min(120000, retryAfterSec * 1000)
          : delays[attempt];
      console.warn(
        `[auto-enrich] HTTP ${res.status} (tentativa ${attempt + 1}/${delays.length + 1}). Aguardando ${Math.round(waitMs / 1000)}s para respeitar rate limit...`,
      );
      await sleep(waitMs);
      continue;
    }

    throw lastError;
  }

  throw lastError;
}

function extractFirstJsonObject(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }
  return null;
}

/**
 * Etapa 1 do Modo Enciclopédia (Arquiteto): gera um Blueprint JSON com 3 capítulos
 * inéditos, complementares e estritamente sem sobreposição com as páginas existentes.
 */
async function generateEncyclopediaBlueprint({
  baseUrl,
  apiKey,
  model,
  subject,
  slug,
  inventoryText,
  wikiOverview,
  chapterCount,
}) {
  const systemPrompt = [
    "Você é o arquiteto curricular de uma enciclopédia do Ensino Médio de altíssimo nível (estilo Wikipédia + pré-vestibular ITA/FUVEST/UNICAMP/UFPR/UEM/UEL/ENEM).",
    "Sua função é analisar o que JÁ existe na aula e planejar capítulos ENCICLOPÉDICOS INÉDITOS que preencham TODAS as lacunas de profundidade — sem repetir NADA do que já existe.",
    "Responda EXCLUSIVAMENTE com UM único objeto JSON válido (sem texto antes nem depois) no formato exato:",
    '{"chapters":[{"title":"Título claro do capítulo","focus":"O que aprofundar em nível enciclopédico","mustCover":["subitem técnico 1","subitem técnico 2","subitem técnico 3","subitem técnico 4"],"wikiQuery":"termo curto de busca na Wikipédia PT"}]}',
    `Retorne exatamente ${chapterCount} capítulos distintos, progressivos e sem sobreposição entre si nem com o conteúdo já existente.`,
  ].join("\n");

  const userPrompt = [
    `Matéria: ${subject} | Tópico: ${slug}`,
    "\nO QUE JÁ EXISTE NA AULA (PROIBIDO REPETIR ESTES TÓPICOS OU DEFINIÇÕES):",
    inventoryText,
    wikiOverview ? `\nPANORAMA WIKIPÉDIA PT/EN (use as seções avançadas para identificar lacunas reais):\n${wikiOverview}` : "",
    `\nPlaneje ${chapterCount} capítulos enciclopédicos inéditos que elevem esta aula ao nível de obra de referência (classificações completas, mecanismos/processos detalhados, exceções de prova, casos especiais, conexões científicas/históricas).`,
  ].join("\n");

  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await callChatCompletion({
        baseUrl,
        apiKey,
        model,
        systemPrompt,
        userPrompt,
        temperature: attempt === 0 ? 0.25 : 0.15,
        maxTokens: 2048,
      });

      const clean = raw
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/```(?:json)?/gi, "")
        .trim();

      const jsonStr = extractFirstJsonObject(clean);
      if (!jsonStr) {
        throw new Error("Arquiteto não retornou objeto JSON balanceado para o Blueprint.");
      }

      const parsed = JSON.parse(jsonStr);
      if (!Array.isArray(parsed.chapters) || parsed.chapters.length === 0) {
        throw new Error("Blueprint enciclopédico sem array 'chapters'.");
      }

      return parsed.chapters.slice(0, chapterCount).map((ch, idx) => ({
        title: String(ch.title || `Aprofundamento Enciclopédico ${idx + 1}`).trim(),
        focus: String(ch.focus || "").trim(),
        mustCover: Array.isArray(ch.mustCover)
          ? ch.mustCover.map((x) => String(x).trim()).filter(Boolean).slice(0, 8)
          : [],
        wikiQuery: String(ch.wikiQuery || slug.replace(/-/g, " ")).trim(),
      }));
    } catch (err) {
      lastErr = err;
      if (attempt === 0) {
        console.warn(`[auto-enrich] Falha ao interpretar JSON do Blueprint (${err.message}). Tentando novamente em 15s...`);
        await sleep(15000);
      }
    }
  }

  throw lastErr;
}

function updateSiteLogs({ target, addedChars, h2Count, model, nowIso, phase, chaptersAdded, chapterTitles }) {
  try {
    const logs = fs.existsSync(SITE_LOGS_FILE)
      ? JSON.parse(fs.readFileSync(SITE_LOGS_FILE, "utf8"))
      : {
          schedule: "Modo Enciclopédia 24h (Cloudflare Cron · a cada 15 min · Lote anti-429)",
          excludedSubjects: ["Inglês", "Espanhol", "Matemática Financeira", "Projeto de Vida"],
          totalQueueTarget: 243,
          lastRunAt: null,
          entries: [],
        };

    logs.schedule =
      "Robô 1 (Fase 1) + Robô 2 (Enciclopédia · 2ª API) · 10 em 10 min via Cloudflare Cron";
    logs.lastRunAt = nowIso;
    if (!Array.isArray(logs.entries)) logs.entries = [];

    const href = `/${target.areaId}/${target.subjectSlug}/${target.slug}/`;
    logs.entries.push({
      id: `${target.key}-p${phase}-${nowIso}`,
      phase,
      subject: target.subject,
      areaId: target.areaId,
      slug: target.slug,
      href,
      beforeChars: target.totalChars,
      addedChars,
      h2Count,
      chaptersAdded,
      chapterTitles: chapterTitles || [],
      model,
      enrichedAt: nowIso,
    });
    fs.writeFileSync(SITE_LOGS_FILE, `${JSON.stringify(logs, null, 2)}\n`, "utf8");
  } catch (logErr) {
    console.warn(`[auto-enrich] Aviso ao gravar auto-enrich-logs.json: ${logErr.message}`);
  }
}

function writeLastRunSummary(payload) {
  const json = `${JSON.stringify(payload, null, 2)}\n`;
  fs.writeFileSync(path.join(__dirname, "last-run.json"), json, "utf8");
  if (payload?.phase) {
    fs.writeFileSync(path.join(__dirname, `last-run-p${payload.phase}.json`), json, "utf8");
  }
}

function persistBatchResults({ state, results, skipBuild }) {
  if (!Array.isArray(results) || results.length === 0) return;

  const originalLogsRaw = fs.existsSync(SITE_LOGS_FILE)
    ? fs.readFileSync(SITE_LOGS_FILE, "utf8")
    : null;

  for (const res of results) {
    updateSiteLogs({
      target: res.target,
      addedChars: res.addedChars,
      h2Count: res.h2Count,
      model: res.model,
      nowIso: res.nowIso,
      phase: res.phase,
      chaptersAdded: res.chaptersAdded,
      chapterTitles: res.chapterTitles || [],
    });
  }

  if (!skipBuild) {
    try {
      console.log("[auto-enrich] Executando npm run build (único build validando todo o lote + Logs)...");
      const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
      execSync(`${npmCmd} run build`, { cwd: SITE_ROOT, stdio: "inherit" });
    } catch (err) {
      console.error("[auto-enrich] Build falhou — revertendo todas as aulas do lote e logs automaticamente!");
      for (const res of results) {
        fs.writeFileSync(res.target.filePath, res.originalRaw, "utf8");
      }
      if (originalLogsRaw !== null) {
        fs.writeFileSync(SITE_LOGS_FILE, originalLogsRaw, "utf8");
      }
      throw err;
    }
  }

  const summaries = [];
  for (const res of results) {
    if (res.phase === 1) {
      state.enriched[res.target.key] = {
        subject: res.target.subject,
        slug: res.target.slug,
        model: res.model,
        addedChars: res.addedChars,
        h2Count: res.h2Count,
        enrichedAt: res.nowIso,
      };
    } else {
      state.phase2Enriched[res.target.key] = {
        subject: res.target.subject,
        slug: res.target.slug,
        model: res.model,
        chaptersAdded: res.chaptersAdded,
        chapterTitles: res.chapterTitles || [],
        addedChars: res.addedChars,
        h2Count: res.h2Count,
        totalPagesNow: res.totalPagesNow,
        enrichedAt: res.nowIso,
      };
    }
    state.lastRunAt = res.nowIso;

    const summary = {
      phase: res.phase,
      robotLabel: res.robotLabel,
      key: res.target.key,
      subject: res.target.subject,
      slug: res.target.slug,
      file: path.relative(path.resolve(SITE_ROOT, ".."), res.target.filePath).replace(/\\/g, "/"),
      beforeChars: res.target.totalChars,
      addedChars: res.addedChars,
      chaptersAdded: res.chaptersAdded,
      chapterTitles: res.chapterTitles || [],
      totalPagesNow: res.totalPagesNow,
      model: res.model,
    };
    summaries.push(summary);
    writeLastRunSummary(summary);
  }

  saveState(state);
  fs.writeFileSync(
    path.join(__dirname, "last-run-dual.json"),
    `${JSON.stringify(summaries, null, 2)}\n`,
    "utf8",
  );
}

async function executePhase1({ target, apiKey, baseUrl, model, robotLabel = "Robô 1" }) {
  const memoryPrompt = loadPromptFile(MEMORY_FILE);
  const originalRaw = fs.readFileSync(target.filePath, "utf8");
  const lesson = parseLessonTsFile(target.filePath);
  const wikiData = await fetchWikipediaTopicOverview({ subject: target.subject, slug: target.slug });

  const userPrompt = [
    `Matéria: ${target.subject} | Tópico: ${target.slug}`,
    wikiData.summaryBlock ? `\nBase factual complementar (Wikipédia PT/EN):\n${wikiData.summaryBlock.slice(0, 1600)}` : "",
    "\nTexto atual da Página 1 (leia o que já foi citado por cima e APROFUNDE na sequência com classificações, tipos, características e detalhes que faltaram — NÃO repita definições nem fórmulas estáticas já escritas aqui):",
    lesson.pages[0].slice(0, 4200),
  ].join("\n");

  let cleanPage2 = "";
  let check = null;
  let lastErrors = [];

  for (let tryNum = 0; tryNum < 2; tryNum++) {
    console.log(
      `[auto-enrich] [${robotLabel} · Fase 1] Chamando ${model} para ${target.key} (tentativa ${tryNum + 1}/2)...`,
    );
    const retryNote =
      tryNum === 1
        ? `\n\nCORREÇÃO OBRIGATÓRIA: a versão anterior foi rejeitada pelos seguintes motivos:\n- ${lastErrors.join("\n- ")}\nCorrija TODOS esses itens agora: gere entre 4.000 e 14.000 caracteres (máximo absoluto 20.000), inclua pelo menos 3 seções ## inéditas, pelo menos 1 tabela comparativa em Markdown (|...|), pelo menos 1 lista numerada (1. ...) e ZERO crases ou HTML.`
        : "";

    const rawPage2 = await callChatCompletion({
      baseUrl,
      apiKey,
      model,
      systemPrompt: memoryPrompt,
      userPrompt: userPrompt + retryNote,
      temperature: tryNum === 0 ? 0.35 : 0.25,
      maxTokens: 12288,
    });

    cleanPage2 = sanitizeMarkdown(rawPage2);
    check = validateNewPage(cleanPage2, {
      minChars: 2200,
      maxChars: 20000,
      requireOrderedList: true,
      existingPages: lesson.pages,
    });
    if (check.ok) break;

    lastErrors = check.errors;
    console.warn(
      `[auto-enrich] [${robotLabel} · Fase 1] Tentativa ${tryNum + 1}/2 rejeitada: ${check.errors.join(" | ")}`,
    );
    if (tryNum === 0) {
      await sleep(15000);
    }
  }

  if (!check || !check.ok) {
    throw new Error(`Validação Fase 1 rejeitou o conteúdo gerado:\n- ${lastErrors.join("\n- ")}`);
  }

  const extraCredit =
    " Aprofundamento complementar de classificações, características, atualidades e questões de vestibular orientado por fontes abertas e editais oficiais (Wikipédia PT/EN CC BY-SA 4.0, Agência Brasil EBC, IPARDES/AEN-PR, SciELO e bancas PR/ENEM).";
  const mergedCredits = lesson.credits.includes("Aprofundamento complementar")
    ? lesson.credits
    : `${lesson.credits}${extraCredit}`;

  const updatedLesson = {
    credits: mergedCredits,
    pages: [...lesson.pages, cleanPage2],
  };

  const nowIso = new Date().toISOString();
  fs.writeFileSync(target.filePath, serializeLessonTsFile(updatedLesson), "utf8");

  console.log(
    `[auto-enrich] [${robotLabel} · Fase 1] Sucesso! ${target.key} enriquecida com +${check.charCount} chars (${check.h2Count} seções ##).`,
  );

  return {
    phase: 1,
    robotLabel,
    target,
    addedChars: check.charCount,
    h2Count: check.h2Count,
    chaptersAdded: 1,
    chapterTitles: [],
    totalPagesNow: updatedLesson.pages.length,
    model,
    nowIso,
    originalRaw,
  };
}

async function executePhase2Encyclopedia({
  target,
  apiKey,
  baseUrl,
  model,
  batchSize,
  pacingMs,
  robotLabel = "Robô 2",
}) {
  const encMemory = loadPromptFile(ENCYCLOPEDIA_MEMORY_FILE);
  const originalRaw = fs.readFileSync(target.filePath, "utf8");
  const lesson = parseLessonTsFile(target.filePath);

  console.log(
    `[auto-enrich] [Fase 2 Enciclopédia] Coletando panorama Wikipédia PT/EN para ${target.key}...`,
  );
  const wikiOverview = await fetchWikipediaTopicOverview({
    subject: target.subject,
    slug: target.slug,
  });

  const initialInventory = buildExistingInventory(lesson.pages);
  console.log(
    `[auto-enrich] [Fase 2 Enciclopédia] Gerando Blueprint de ${batchSize} capítulos inéditos...`,
  );
  const blueprint = await generateEncyclopediaBlueprint({
    baseUrl,
    apiKey,
    model,
    subject: target.subject,
    slug: target.slug,
    inventoryText: initialInventory.compactText,
    wikiOverview: wikiOverview.summaryBlock,
    chapterCount: batchSize,
  });

  console.log("[auto-enrich] Blueprint definido:");
  blueprint.forEach((ch, idx) => {
    console.log(`  ${idx + 1}. ${ch.title} (wiki: "${ch.wikiQuery}")`);
  });

  const workingPages = [...lesson.pages];
  const acceptedChapters = [];
  let totalAddedChars = 0;
  let totalH2Added = 0;

  for (let i = 0; i < blueprint.length; i++) {
    const ch = blueprint[i];
    // Pausa anti-429 obrigatória ANTES de cada chamada de escrita
    console.log(
      `[auto-enrich] Pausa anti-429 de ${Math.round(pacingMs / 1000)}s antes do capítulo ${i + 1}/${blueprint.length}...`,
    );
    await sleep(pacingMs);

    const wikiChapterText = await fetchWikipediaForChapter({
      subject: target.subject,
      slug: target.slug,
      chapterQuery: ch.wikiQuery || ch.title,
      maxChars: 3200,
    });

    // Atualiza inventário incluindo capítulos já gerados neste mesmo lote (ZERO repetição entre capítulos!)
    const liveInventory = buildExistingInventory(workingPages);

    const userPrompt = [
      `Matéria: ${target.subject} | Tópico: ${target.slug}`,
      `CAPÍTULO DESIGNADO (${i + 1} de ${blueprint.length}): ${ch.title}`,
      `Foco enciclopédico exclusivo: ${ch.focus}`,
      ch.mustCover.length > 0
        ? `Subitens obrigatórios a detalhar em profundidade:\n${ch.mustCover.map((m) => `- ${m}`).join("\n")}`
        : "",
      `\nINVENTÁRIO DO QUE JÁ EXISTE NAS PÁGINAS ANTERIORES (PROIBIDO REPETIR QUALQUER SEÇÃO OU DEFINIÇÃO ABAIXO):\n${liveInventory.compactText}`,
      wikiChapterText
        ? `\nBASE FACTUAL WIKIPÉDIA PT/EN PARA ESTE CAPÍTULO (reescreva de forma autoral e estruturada):\n${wikiChapterText}`
        : "",
      "\nEscreva agora a página enciclopédica completa deste capítulo (entre 6.000 e 10.500 caracteres, mínimo 3 seções ## inéditas + pelo menos 1 tabela comparativa |...|).",
    ]
      .filter(Boolean)
      .join("\n");

    let accepted = null;
    for (let tryNum = 0; tryNum < 2; tryNum++) {
      console.log(
        `[auto-enrich] [Fase 2] Gerando capítulo ${i + 1}/${blueprint.length}: "${ch.title}" (tentativa ${tryNum + 1}/2)...`,
      );
      const retryNote =
        tryNum === 1
          ? "\n\nCORREÇÃO OBRIGATÓRIA: a versão anterior falhou na validação anti-duplicação ou de estrutura. Crie títulos ## 100% inéditos, pelo menos 1 tabela Markdown |...|, mínimo 2.800 caracteres, sem crases, sem HTML e sem repetir nenhum parágrafo anterior."
          : "";

      const rawChapter = await callChatCompletion({
        baseUrl,
        apiKey,
        model,
        systemPrompt: encMemory,
        userPrompt: userPrompt + retryNote,
        temperature: tryNum === 0 ? 0.32 : 0.4,
        maxTokens: 12288,
      });

      const cleanChapter = sanitizeMarkdown(rawChapter);
      const check = validateNewPage(cleanChapter, {
        minChars: 2600,
        maxChars: 24000,
        requireOrderedList: false,
        existingPages: workingPages,
      });

      if (check.ok) {
        accepted = { title: ch.title, text: cleanChapter, check };
        break;
      }

      console.warn(
        `[auto-enrich] Capítulo "${ch.title}" rejeitado na tentativa ${tryNum + 1}: ${check.errors.join(" | ")}`,
      );
      if (tryNum === 0) {
        await sleep(pacingMs);
      }
    }

    if (accepted) {
      workingPages.push(accepted.text);
      acceptedChapters.push(accepted.title);
      totalAddedChars += accepted.check.charCount;
      totalH2Added += accepted.check.h2Count;
      console.log(
        `[auto-enrich] Capítulo aprovado: "${accepted.title}" (+${accepted.check.charCount} chars, ${accepted.check.h2Count} seções ##).`,
      );
    } else {
      console.warn(`[auto-enrich] Capítulo "${ch.title}" pulado após 2 tentativas para preservar qualidade.`);
    }
  }

  if (acceptedChapters.length === 0) {
    throw new Error("Nenhum capítulo enciclopédico passou nas travas de qualidade e anti-duplicação.");
  }

  const encCredit =
    " Expansão Enciclopédica Multi-Páginas (Modo Wikipédia do Ensino Médio) baseada em referências abertas (Wikipédia PT/EN CC BY-SA 4.0, OpenStax/SciELO e editais oficiais).";
  const mergedCredits = lesson.credits.includes("Expansão Enciclopédica Multi-Páginas")
    ? lesson.credits
    : `${lesson.credits}${encCredit}`;

  const updatedLesson = {
    credits: mergedCredits,
    pages: workingPages,
  };

  const nowIso = new Date().toISOString();
  fs.writeFileSync(target.filePath, serializeLessonTsFile(updatedLesson), "utf8");

  console.log(
    `[auto-enrich] [${robotLabel} · Fase 2 Enciclopédia] Sucesso! ${target.key} recebeu +${acceptedChapters.length} capítulos (+${totalAddedChars} chars, agora com ${workingPages.length} páginas).`,
  );

  return {
    phase: 2,
    robotLabel,
    target,
    addedChars: totalAddedChars,
    h2Count: totalH2Added,
    chaptersAdded: acceptedChapters.length,
    chapterTitles: acceptedChapters,
    totalPagesNow: workingPages.length,
    model,
    nowIso,
    originalRaw,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const skipBuild = args.includes("--skip-build");
  const dualMode = args.includes("--dual") || process.env.ENRICH_PHASE === "both";
  const simulatePhase1Done = args.includes("--simulate-phase1-done");

  const getArg = (flag, envKey) => {
    const idx = args.indexOf(flag);
    return (idx !== -1 ? args[idx + 1] : process.env[envKey]) || "";
  };

  const filterSubject = getArg("--subject", "ENRICH_SUBJECT");
  const filterSlug = getArg("--slug", "ENRICH_SLUG");
  const requestedPhase = getArg("--phase", "ENRICH_PHASE");
  const batchSize = Math.max(
    1,
    Math.min(4, Number(getArg("--batch", "ENRICH_BATCH")) || PHASE2_CHAPTERS_PER_LESSON),
  );
  const pacingMs = Math.max(
    5000,
    Number(getArg("--pacing-ms", "ENRICH_PACING_MS")) || ANTI_429_PACING_MS,
  );

  const sourceCount = loadSourcesCount();
  const state = loadState();
  const baseUrl = process.env.AI_BASE_URL || "https://integrate.api.nvidia.com/v1";

  const phase1Queue = simulatePhase1Done
    ? []
    : discoverPhase1Queue(state, filterSubject, filterSlug);
  const phase2Queue = discoverPhase2Queue(state, filterSubject, filterSlug);

  // =========================================================================
  // MODO PARALELO (--dual): Robô 1 + Robô 2 no mesmo ciclo sem race condition
  // =========================================================================
  if (dualMode) {
    const apiKey1 = process.env.AI_API_KEY || process.env.NVIDIA_API_KEY || "";
    const model1 = process.env.AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b";
    const apiKey2 = process.env.AI_API_KEY_ENCYCLOPEDIA || "";
    const model2 = process.env.AI_MODEL_ENCYCLOPEDIA || "nvidia/nemotron-3.5-super-vl-120b-a12b";

    const tasks = [];

    if (phase1Queue.length > 0) {
      // Cenário A: Robô 1 conclui a Fase 1 enquanto Robô 2 avança na Fase 2 atrás dele
      const target1 = phase1Queue[0];
      if (dryRun || apiKey1) {
        tasks.push({
          robotLabel: "Robô 1",
          phase: 1,
          target: target1,
          apiKey: apiKey1,
          model: model1,
        });
      }
      const target2 = phase2Queue.find((item) => item.key !== target1.key);
      if (target2 && (dryRun || apiKey2)) {
        tasks.push({
          robotLabel: "Robô 2",
          phase: 2,
          target: target2,
          apiKey: apiKey2,
          model: model2,
        });
      }
    } else if (phase2Queue.length > 0) {
      // Cenário B (Fase 1 100% concluída!): Robô 2 pega a frente da fila Fase 2 e Robô 1 pega o verso da fila Fase 2!
      const frontTarget = phase2Queue[0];
      if (dryRun || apiKey2) {
        tasks.push({
          robotLabel: "Robô 2 (Frente)",
          phase: 2,
          target: frontTarget,
          apiKey: apiKey2,
          model: model2,
        });
      }
      if (phase2Queue.length >= 2) {
        const backTarget = phase2Queue[phase2Queue.length - 1];
        if (backTarget.key !== frontTarget.key && (dryRun || apiKey1)) {
          tasks.push({
            robotLabel: "Robô 1 (Verso)",
            phase: 2,
            target: backTarget,
            apiKey: apiKey1,
            model: model1,
          });
        }
      }
    }

    if (tasks.length === 0) {
      console.log(
        "[auto-enrich] [Modo Dual] Todas as 15 matérias concluídas na Fase 1 e na Fase 2 Enciclopédia! Nenhuma aula pendente.",
      );
      return;
    }

    console.log(
      `[auto-enrich] [Modo Dual Paralelo] Fontes: ${sourceCount} | Pendentes Fase 1: ${phase1Queue.length} | Pendentes Fase 2: ${phase2Queue.length}`,
    );
    for (const t of tasks) {
      console.log(
        `  -> ${t.robotLabel} [Fase ${t.phase}]: ${t.target.subject} / ${t.target.slug} (${t.target.pageCount} págs, ${t.target.totalChars} chars)`,
      );
    }

    if (dryRun) {
      console.log("[auto-enrich] Modo --dry-run --dual concluído sem colisões.");
      return;
    }

    const settled = await Promise.allSettled(
      tasks.map((t) =>
        t.phase === 1
          ? executePhase1({
              target: t.target,
              apiKey: t.apiKey,
              baseUrl,
              model: t.model,
              robotLabel: t.robotLabel,
            })
          : executePhase2Encyclopedia({
              target: t.target,
              apiKey: t.apiKey,
              baseUrl,
              model: t.model,
              batchSize,
              pacingMs,
              robotLabel: t.robotLabel,
            }),
      ),
    );

    const succeeded = [];
    settled.forEach((outcome, idx) => {
      if (outcome.status === "fulfilled") {
        succeeded.push(outcome.value);
      } else {
        console.warn(
          `[auto-enrich] [${tasks[idx].robotLabel}] Falhou isoladamente (${outcome.reason?.message || outcome.reason}). O outro robô não será afetado.`,
        );
      }
    });

    if (succeeded.length === 0) {
      console.warn("[auto-enrich] [Modo Dual] Nenhuma tarefa concluiu neste ciclo; encerrando sem alterações.");
      return;
    }

    persistBatchResults({ state, results: succeeded, skipBuild });
    return;
  }

  // =========================================================================
  // MODO INDIVIDUAL (--phase 1 ou --phase 2)
  // =========================================================================
  const activePhase = requestedPhase === "2" ? 2 : 1;
  const finalQueue = activePhase === 1 ? phase1Queue : phase2Queue;

  if (finalQueue.length === 0) {
    if (activePhase === 1) {
      console.log(
        "[auto-enrich] [Robô 1 · Fase 1] Todas as 15 matérias concluídas na Fase 1!",
      );
    } else {
      console.log(
        "[auto-enrich] [Robô 2 · Fase 2 Enciclopédia] Nenhuma aula elegível pendente no momento.",
      );
    }
    return;
  }

  const target = finalQueue[0];

  console.log(
    `[auto-enrich] Fase ${activePhase} ${activePhase === 2 ? "(Modo Enciclopédia · Lote " + batchSize + " capítulos · Pausa " + Math.round(pacingMs / 1000) + "s anti-429)" : "(Base)"} | Fontes: ${sourceCount} | Pendentes nesta fase: ${finalQueue.length}`,
  );
  console.log(
    `[auto-enrich] Próximo alvo: ${target.subject} / ${target.slug} (matéria #${target.order}, ${target.pageCount} págs, ${target.totalChars} chars atuais)`,
  );

  if (dryRun) {
    console.log(`[auto-enrich] Modo --dry-run (Fase ${activePhase}) concluído. Top 10 da fila:`);
    for (const item of finalQueue.slice(0, 10)) {
      console.log(
        `  - [#${item.order}] ${item.key} (${item.subject}, ${item.pageCount} págs, ${item.totalChars} chars)`,
      );
    }
    return;
  }

  const apiKey = process.env.AI_API_KEY || process.env.NVIDIA_API_KEY || "";
  const model = process.env.AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b";

  if (!apiKey) {
    throw new Error(
      "Variável AI_API_KEY (ou NVIDIA_API_KEY) não configurada. Adicione o secret AI_API_KEY no GitHub.",
    );
  }

  const result =
    activePhase === 1
      ? await executePhase1({ target, apiKey, baseUrl, model, robotLabel: "Robô 1" })
      : await executePhase2Encyclopedia({
          target,
          apiKey,
          baseUrl,
          model,
          batchSize,
          pacingMs,
          robotLabel: "Robô 2",
        });

  persistBatchResults({ state, results: [result], skipBuild });
}

main().catch((err) => {
  console.error(`[auto-enrich] ERRO: ${err.message}`);
  process.exit(1);
});
