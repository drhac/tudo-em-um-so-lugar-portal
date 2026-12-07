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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, "..", "..");
const TOPICS_ROOT = path.join(SITE_ROOT, "lib", "topics");
const POLISH_STATE_FILE = path.join(__dirname, "polish-state.json");
const POLISH_MEMORY_FILE = path.join(__dirname, "polish-memory.md");
const FLASHCARDS_FILE = path.join(SITE_ROOT, "lib", "flashcards-data.json");
const SITE_LOGS_FILE = path.join(SITE_ROOT, "lib", "auto-enrich-logs.json");
const LAST_RUN_POLISH_FILE = path.join(__dirname, "last-run-polish.json");

/**
 * Ordem estrita matéria por matéria (idêntica a run.mjs).
 * EXCLUÍDAS por orientação editorial: Inglês, Espanhol, Matemática Financeira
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
const ANTI_429_PACING_MS = 40000;
const MAX_EXPANDED_PAGES_PER_LESSON = 4;
const ALLOWED_CARD_TAGS = new Set(["Conceito", "Fórmula", "Exceção", "Pegadinha"]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadPromptFile(filePath) {
  return fs.readFileSync(filePath, "utf8").trim();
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

function loadPolishState() {
  if (!fs.existsSync(POLISH_STATE_FILE)) {
    return { polished: {}, lastRunAt: null };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(POLISH_STATE_FILE, "utf8"));
    return {
      polished: parsed.polished && typeof parsed.polished === "object" ? parsed.polished : {},
      lastRunAt: parsed.lastRunAt ?? null,
    };
  } catch {
    return { polished: {}, lastRunAt: null };
  }
}

function savePolishState(state) {
  fs.writeFileSync(POLISH_STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

function loadFlashcardsStore() {
  if (!fs.existsSync(FLASHCARDS_FILE)) {
    return { updatedAt: null, decks: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(FLASHCARDS_FILE, "utf8"));
    return {
      updatedAt: parsed.updatedAt ?? null,
      decks: parsed.decks && typeof parsed.decks === "object" ? parsed.decks : {},
    };
  } catch {
    return { updatedAt: null, decks: {} };
  }
}

function saveFlashcardsStore(store) {
  fs.writeFileSync(FLASHCARDS_FILE, `${JSON.stringify(store, null, 2)}\n`, "utf8");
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
          deckKey: `${entry.areaId}/${entry.subjectSlug}/${slug}`,
          slug,
          subject: entry.subject,
          areaId: entry.areaId,
          subjectSlug: entry.subjectSlug,
          dir: entry.dir,
          order: entry.order,
          filePath,
          totalChars,
          pageCount: lesson.pages.length,
        });
      } catch {
        // Ignora arquivos fora do padrão simples sem quebrar o robô
      }
    }
  }

  all.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  return all;
}

function discoverPolishQueue(state, filterSubject, filterSlug) {
  return discoverAllTargets(filterSubject, filterSlug).filter(
    (item) => !state.polished[item.key],
  );
}

/**
 * Chamada OpenAI-compatível blindada contra 429 e 5xx:
 * retry exponencial 25s -> 55s -> 95s respeitando Retry-After.
 */
async function callChatCompletion({
  baseUrl,
  apiKey,
  model,
  systemPrompt,
  userPrompt,
  temperature = 0.2,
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

    if ((res.status === 429 || res.status >= 500) && attempt < delays.length) {
      const retryAfterSec = Number(res.headers.get("retry-after"));
      const waitMs =
        Number.isFinite(retryAfterSec) && retryAfterSec > 0
          ? Math.min(120000, retryAfterSec * 1000)
          : delays[attempt];
      console.warn(
        `[auto-polish] HTTP ${res.status} (tentativa ${attempt + 1}/${delays.length + 1}). Aguardando ${Math.round(waitMs / 1000)}s para respeitar rate limit...`,
      );
      await sleep(waitMs);
      continue;
    }

    throw lastError;
  }

  throw lastError;
}

/**
 * Extrator JSON balanceado caracter por caracter (respeitando strings e escapes).
 */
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

function countH2(markdown) {
  return (String(markdown || "").match(/^##\s+.+$/gm) || []).length;
}

/**
 * Trava rígida anti-perda para revisão técnico-ortográfica:
 * 1. Mantém entre 88% e 115% do tamanho original;
 * 2. Mantém o mesmo número (ou mais) de seções ##;
 * 3. Não introduz ####, crases, HTML ou "Conteúdo em breve" (validado com validateNewPage).
 */
function validatePolishedPage(original, revised) {
  const errors = [];
  const origText = String(original || "").trim();
  const cleanText = String(revised || "").trim();

  const minAllowed = Math.floor(origText.length * 0.88);
  const maxAllowed = Math.ceil(origText.length * 1.15);

  if (cleanText.length < minAllowed) {
    errors.push(
      `Perda excessiva de conteúdo (${cleanText.length} chars; mínimo 88% = ${minAllowed} chars).`,
    );
  }
  if (cleanText.length > maxAllowed) {
    errors.push(
      `Inflação excessiva de conteúdo (${cleanText.length} chars; máximo 115% = ${maxAllowed} chars).`,
    );
  }

  const origH2 = countH2(origText);
  const cleanH2 = countH2(cleanText);
  if (cleanH2 < origH2) {
    errors.push(`Seções ## removidas (antes: ${origH2}, depois: ${cleanH2}).`);
  }

  // Usa validateNewPage para garantir compatibilidade estrita com LessonReader
  const readerCheck = validateNewPage(cleanText, {
    minChars: minAllowed,
    maxChars: maxAllowed,
    requireOrderedList: false,
    existingPages: [],
  });

  const origHasTable = /^\|.+\|\s*\n\|[\s:-]+\|/m.test(origText);
  for (const err of readerCheck.errors) {
    // Permite preservar páginas antigas que originalmente tinham <3 ## ou não tinham tabela
    if (!origHasTable && /tabela comparativa/i.test(err)) continue;
    if (origH2 < 3 && /Poucas seções ##/i.test(err)) continue;
    if (!errors.includes(err)) {
      errors.push(err);
    }
  }

  if (/Conteúdo em breve/i.test(cleanText)) {
    errors.push('Introduziu texto proibido "Conteúdo em breve".');
  }
  if (/^#{4,}\s/m.test(cleanText)) {
    errors.push("Introduziu título #### ou superior (proibido no LessonReader).");
  }
  if (/`/.test(cleanText)) {
    errors.push("Introduziu crase/backtick (proibido no LessonReader).");
  }
  if (/<(?:div|span|script|iframe|style|table|p|br|h[1-6])\b/i.test(cleanText)) {
    errors.push("Introduziu tag HTML bruta (proibido no LessonReader).");
  }

  return {
    ok: errors.length === 0,
    errors,
    origChars: origText.length,
    revisedChars: cleanText.length,
    origH2,
    revisedH2: cleanH2,
  };
}

function buildFlashcardExcerpts(pages) {
  const chunks = [];
  let budget = 5500;
  for (let i = 0; i < pages.length && budget > 300; i++) {
    const sliceLen = Math.min(1200, budget);
    const excerpt = String(pages[i] || "").trim().slice(0, sliceLen);
    chunks.push(`[Página ${i + 1}]\n${excerpt}`);
    budget -= excerpt.length;
  }
  return chunks.join("\n\n");
}

function normalizeTag(rawTag) {
  const raw = String(rawTag || "").trim();
  if (ALLOWED_CARD_TAGS.has(raw)) return raw;
  const lower = raw.toLowerCase();
  if (lower.includes("fórmul") || lower.includes("formul")) return "Fórmula";
  if (lower.includes("exce")) return "Exceção";
  if (lower.includes("pegadinha") || lower.includes("armadilha")) return "Pegadinha";
  return "Conceito";
}

async function generateCuratedFlashcards({
  baseUrl,
  apiKey,
  model,
  target,
  pages,
  pacingMs,
  robotLabel,
}) {
  const inventory = buildExistingInventory(pages);
  const excerpts = buildFlashcardExcerpts(pages);

  const systemPrompt = [
    'Você é o curador de revisão ativa (spaced repetition) do portal educacional brasileiro "Tudo em um só lugar" (ENEM, FUVEST, UNICAMP, UFPR, UEM, UEL).',
    "Sua tarefa é criar de 8 a 10 flashcards curados de ALTO RENDIMENTO cobrindo os conceitos, fórmulas, exceções e pegadinhas de vestibular mais cobrados desta aula.",
    "Regras obrigatórias:",
    "- Cada pergunta (front) deve ser objetiva, desafiadora e autocontida (máx. 180 caracteres).",
    "- Cada resposta (back) deve ser tecnicamente precisa, direta e concisa (máx. 320 caracteres), em PT-BR impecável.",
    '- Cada card deve ter "tag" estritamente entre: "Conceito", "Fórmula", "Exceção" ou "Pegadinha".',
    "- Proibido usar HTML, crases/backticks ou marcadores Markdown quebrados nos campos.",
    "Responda EXCLUSIVAMENTE com UM único objeto JSON válido (sem texto antes nem depois) no formato exato:",
    '{"cards":[{"front":"Pergunta objetiva e desafiadora","back":"Resposta técnica precisa e concisa","tag":"Conceito"}]}',
  ].join("\n");

  const userPrompt = [
    `Matéria: ${target.subject} | Tópico: ${target.slug}`,
    `\nINVENTÁRIO DE SEÇÕES E TERMOS-CHAVE DA AULA:\n${inventory.compactText}`,
    `\nTRECHOS-CHAVE DAS PÁGINAS DA AULA:\n${excerpts}`,
    "\nGere agora exatamente 8 a 10 flashcards curados de alto rendimento cobrindo todo o arco da aula em JSON estrito.",
  ].join("\n");

  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      console.log(
        `[auto-polish] [${robotLabel}] Gerando flashcards curados para ${target.key} (tentativa ${attempt + 1}/2)...`,
      );
      const raw = await callChatCompletion({
        baseUrl,
        apiKey,
        model,
        systemPrompt,
        userPrompt,
        temperature: attempt === 0 ? 0.25 : 0.15,
        maxTokens: 3072,
      });

      const clean = raw
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/```(?:json)?/gi, "")
        .trim();

      const jsonStr = extractFirstJsonObject(clean);
      if (!jsonStr) {
        throw new Error("Resposta de flashcards sem objeto JSON balanceado.");
      }

      const parsed = JSON.parse(jsonStr);
      if (!Array.isArray(parsed.cards) || parsed.cards.length === 0) {
        throw new Error("JSON de flashcards sem array 'cards' válido.");
      }

      const seenFronts = new Set();
      const cards = [];
      for (const item of parsed.cards) {
        const front = String(item?.front || "")
          .replace(/`/g, "")
          .replace(/\s+/g, " ")
          .trim();
        const back = String(item?.back || "")
          .replace(/`/g, "")
          .replace(/\s+/g, " ")
          .trim();
        if (front.length < 10 || back.length < 8) continue;
        const normFront = front.toLowerCase();
        if (seenFronts.has(normFront)) continue;
        seenFronts.add(normFront);
        cards.push({
          front,
          back,
          tag: normalizeTag(item?.tag),
        });
        if (cards.length >= 10) break;
      }

      if (cards.length < 6) {
        throw new Error(`Poucos flashcards válidos gerados (${cards.length}; mínimo aceitável: 6).`);
      }

      return cards;
    } catch (err) {
      lastErr = err;
      if (attempt === 0) {
        const waitMs = Math.min(pacingMs, 20000);
        console.warn(
          `[auto-polish] [${robotLabel}] Falha nos flashcards de ${target.key} (${err.message}). Novo retry em ${Math.round(waitMs / 1000)}s...`,
        );
        await sleep(waitMs);
      }
    }
  }

  throw lastErr;
}

async function executePolishForLesson({
  target,
  apiKey,
  baseUrl,
  model,
  pacingMs,
  robotLabel,
}) {
  const polishMemory = loadPromptFile(POLISH_MEMORY_FILE);
  const originalRaw = fs.readFileSync(target.filePath, "utf8");
  const lesson = parseLessonTsFile(target.filePath);
  const workingPages = [...lesson.pages];

  // Etapa A: Revisão Técnico-Ortográfica das páginas expandidas (idx >= 1, até 4 páginas)
  const maxIdx = Math.min(workingPages.length - 1, MAX_EXPANDED_PAGES_PER_LESSON);
  let apiCallsMade = 0;
  let pagesChecked = 0;
  let pagesPolished = 0;
  let pagesKeptOriginal = 0;
  let netCharDelta = 0;

  for (let idx = 1; idx <= maxIdx; idx++) {
    const originalPage = workingPages[idx];
    pagesChecked++;

    if (apiCallsMade > 0) {
      console.log(
        `[auto-polish] [${robotLabel}] Pausa anti-429 de ${Math.round(pacingMs / 1000)}s antes de revisar página ${idx + 1} de ${target.slug}...`,
      );
      await sleep(pacingMs);
    }

    const userPrompt = [
      `Matéria: ${target.subject} | Tópico: ${target.slug} | Página ${idx + 1} de ${workingPages.length}`,
      "Revise exclusivamente ortografia, terminologia científica, concordância, acentuação, unidades do SI e rigor factual pontual, preservando 100% da estrutura e do tamanho original:",
      "",
      originalPage,
    ].join("\n");

    try {
      console.log(
        `[auto-polish] [${robotLabel}] Revisando página ${idx + 1}/${workingPages.length} de ${target.key} (${originalPage.length} chars)...`,
      );
      apiCallsMade++;
      const rawRevised = await callChatCompletion({
        baseUrl,
        apiKey,
        model,
        systemPrompt: polishMemory,
        userPrompt,
        temperature: 0.15,
        maxTokens: 12288,
      });

      const cleanRevised = sanitizeMarkdown(rawRevised);
      const check = validatePolishedPage(originalPage, cleanRevised);

      if (check.ok) {
        if (cleanRevised !== originalPage) {
          workingPages[idx] = cleanRevised;
          pagesPolished++;
          netCharDelta += cleanRevised.length - originalPage.length;
          console.log(
            `[auto-polish] [${robotLabel}] Página ${idx + 1} aprovada (${originalPage.length} -> ${cleanRevised.length} chars, ${check.revisedH2} seções ##).`,
          );
        } else {
          console.log(
            `[auto-polish] [${robotLabel}] Página ${idx + 1} já estava impecável (sem alterações).`,
          );
        }
      } else {
        pagesKeptOriginal++;
        console.warn(
          `[auto-polish] [${robotLabel}] Página ${idx + 1} rejeitada pela trava anti-perda — mantendo original intacta: ${check.errors.join(" | ")}`,
        );
      }
    } catch (err) {
      pagesKeptOriginal++;
      console.warn(
        `[auto-polish] [${robotLabel}] Erro ao revisar página ${idx + 1} de ${target.key} (${err.message}) — mantendo original intacta.`,
      );
    }
  }

  // Etapa B: Gerador de 8 a 10 Flashcards Curados
  if (apiCallsMade > 0) {
    console.log(
      `[auto-polish] [${robotLabel}] Pausa anti-429 de ${Math.round(pacingMs / 1000)}s antes de gerar flashcards de ${target.slug}...`,
    );
    await sleep(pacingMs);
  }

  const cards = await generateCuratedFlashcards({
    baseUrl,
    apiKey,
    model,
    target,
    pages: workingPages,
    pacingMs,
    robotLabel,
  });

  const tsModified = pagesPolished > 0;
  if (tsModified) {
    const updatedLesson = {
      credits: lesson.credits,
      pages: workingPages,
    };
    fs.writeFileSync(target.filePath, serializeLessonTsFile(updatedLesson), "utf8");
  }

  const nowIso = new Date().toISOString();
  console.log(
    `[auto-polish] [${robotLabel}] Concluído ${target.key}: ${pagesPolished}/${pagesChecked} pág(s) polidas (${netCharDelta >= 0 ? "+" : ""}${netCharDelta} chars), ${cards.length} flashcards curados.`,
  );

  return {
    phase: 3,
    robotLabel,
    target,
    tsModified,
    originalRaw,
    pagesChecked,
    pagesPolished,
    pagesKeptOriginal,
    netCharDelta,
    cards,
    model,
    nowIso,
  };
}

function updateSiteLogsForPolish({ target, netCharDelta, pagesPolished, flashcardsCount, model, nowIso }) {
  try {
    const logs = fs.existsSync(SITE_LOGS_FILE)
      ? JSON.parse(fs.readFileSync(SITE_LOGS_FILE, "utf8"))
      : {
          schedule: "Revisão Editorial e Flashcards (Fase 3A)",
          excludedSubjects: ["Inglês", "Espanhol", "Matemática Financeira", "Projeto de Vida"],
          totalQueueTarget: 243,
          lastRunAt: null,
          entries: [],
        };

    logs.lastRunAt = nowIso;
    if (!Array.isArray(logs.entries)) logs.entries = [];

    const href = `/${target.areaId}/${target.subjectSlug}/${target.slug}/`;
    logs.entries.push({
      id: `${target.key}-p3-${nowIso}`,
      phase: 3,
      subject: target.subject,
      areaId: target.areaId,
      slug: target.slug,
      href,
      beforeChars: target.totalChars,
      addedChars: netCharDelta,
      pagesPolished,
      flashcardsCount,
      model,
      enrichedAt: nowIso,
    });
    fs.writeFileSync(SITE_LOGS_FILE, `${JSON.stringify(logs, null, 2)}\n`, "utf8");
  } catch (logErr) {
    console.warn(`[auto-polish] Aviso ao gravar auto-enrich-logs.json: ${logErr.message}`);
  }
}

function persistPolishBatchResults({ state, results, skipBuild }) {
  if (!Array.isArray(results) || results.length === 0) return;

  const originalFlashcardsRaw = fs.existsSync(FLASHCARDS_FILE)
    ? fs.readFileSync(FLASHCARDS_FILE, "utf8")
    : null;
  const originalLogsRaw = fs.existsSync(SITE_LOGS_FILE)
    ? fs.readFileSync(SITE_LOGS_FILE, "utf8")
    : null;

  const flashcardsStore = loadFlashcardsStore();
  for (const res of results) {
    flashcardsStore.decks[res.target.deckKey] = {
      subject: res.target.subject,
      areaId: res.target.areaId,
      subjectSlug: res.target.subjectSlug,
      slug: res.target.slug,
      updatedAt: res.nowIso,
      cards: res.cards,
    };
    flashcardsStore.updatedAt = res.nowIso;

    updateSiteLogsForPolish({
      target: res.target,
      netCharDelta: res.netCharDelta,
      pagesPolished: res.pagesPolished,
      flashcardsCount: res.cards.length,
      model: res.model,
      nowIso: res.nowIso,
    });
  }
  saveFlashcardsStore(flashcardsStore);

  if (!skipBuild) {
    try {
      console.log("[auto-polish] Executando npm run build (validando páginas revisadas + flashcards + logs)...");
      const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
      execSync(`${npmCmd} run build`, { cwd: SITE_ROOT, stdio: "inherit" });
    } catch (err) {
      console.error("[auto-polish] Build falhou — revertendo todas as alterações do lote!");
      for (const res of results) {
        if (res.tsModified) {
          fs.writeFileSync(res.target.filePath, res.originalRaw, "utf8");
        }
      }
      if (originalFlashcardsRaw !== null) {
        fs.writeFileSync(FLASHCARDS_FILE, originalFlashcardsRaw, "utf8");
      } else if (fs.existsSync(FLASHCARDS_FILE)) {
        fs.unlinkSync(FLASHCARDS_FILE);
      }
      if (originalLogsRaw !== null) {
        fs.writeFileSync(SITE_LOGS_FILE, originalLogsRaw, "utf8");
      }
      throw err;
    }
  }

  const summaries = [];
  for (const res of results) {
    state.polished[res.target.key] = {
      subject: res.target.subject,
      slug: res.target.slug,
      deckKey: res.target.deckKey,
      pagesChecked: res.pagesChecked,
      pagesPolished: res.pagesPolished,
      pagesKeptOriginal: res.pagesKeptOriginal,
      netCharDelta: res.netCharDelta,
      flashcardsCount: res.cards.length,
      model: res.model,
      polishedAt: res.nowIso,
    };
    state.lastRunAt = res.nowIso;

    summaries.push({
      phase: 3,
      robotLabel: res.robotLabel,
      key: res.target.key,
      deckKey: res.target.deckKey,
      subject: res.target.subject,
      slug: res.target.slug,
      file: path.relative(path.resolve(SITE_ROOT, ".."), res.target.filePath).replace(/\\/g, "/"),
      pagesChecked: res.pagesChecked,
      pagesPolished: res.pagesPolished,
      netCharDelta: res.netCharDelta,
      flashcardsCount: res.cards.length,
      model: res.model,
      polishedAt: res.nowIso,
    });
  }

  savePolishState(state);
  fs.writeFileSync(
    LAST_RUN_POLISH_FILE,
    `${JSON.stringify(summaries, null, 2)}\n`,
    "utf8",
  );
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const skipBuild = args.includes("--skip-build");
  const dualMode = args.includes("--dual") || process.env.POLISH_MODE === "dual";

  const getArg = (flag, envKey) => {
    const idx = args.indexOf(flag);
    return (idx !== -1 ? args[idx + 1] : process.env[envKey]) || "";
  };

  const filterSubject = getArg("--subject", "POLISH_SUBJECT");
  const filterSlug = getArg("--slug", "POLISH_SLUG");
  const pacingMs = Math.max(
    5000,
    Number(getArg("--pacing-ms", "POLISH_PACING_MS")) || ANTI_429_PACING_MS,
  );

  const state = loadPolishState();
  const baseUrl = process.env.AI_BASE_URL || "https://integrate.api.nvidia.com/v1";
  const queue = discoverPolishQueue(state, filterSubject, filterSlug);

  if (queue.length === 0) {
    console.log(
      "[auto-polish] Todas as aulas elegíveis já foram revisadas na Fase 3A! Nenhuma aula pendente.",
    );
    return;
  }

  // =========================================================================
  // MODO PARALELO (--dual): Robô 1 (frente) + Robô 2 (verso), estritamente disjuntos
  // =========================================================================
  if (dualMode) {
    const apiKey1 = process.env.AI_API_KEY || process.env.NVIDIA_API_KEY || "";
    const model1 = process.env.AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b";
    const apiKey2 = process.env.AI_API_KEY_ENCYCLOPEDIA || "";
    const model2 = process.env.AI_MODEL_ENCYCLOPEDIA || model1;

    const tasks = [];
    const frontTarget = queue[0];
    if (dryRun || apiKey1) {
      tasks.push({
        robotLabel: "Revisor 1 (Frente)",
        target: frontTarget,
        apiKey: apiKey1,
        model: model1,
      });
    }

    if (queue.length >= 2) {
      const backTarget = queue[queue.length - 1];
      if (backTarget.key !== frontTarget.key && (dryRun || apiKey2)) {
        tasks.push({
          robotLabel: "Revisor 2 (Verso)",
          target: backTarget,
          apiKey: apiKey2,
          model: model2,
        });
      }
    }

    if (tasks.length === 0) {
      throw new Error(
        "Nenhuma chave de API configurada (AI_API_KEY / AI_API_KEY_ENCYCLOPEDIA) para o modo --dual.",
      );
    }

    console.log(
      `[auto-polish] [Modo Dual · Fase 3A] Pendentes: ${queue.length} | Pausa anti-429: ${Math.round(pacingMs / 1000)}s`,
    );
    for (const t of tasks) {
      console.log(
        `  -> ${t.robotLabel}: ${t.target.subject} / ${t.target.slug} (deck: ${t.target.deckKey}, ${t.target.pageCount} págs, ${t.target.totalChars} chars)`,
      );
    }

    if (dryRun) {
      console.log("[auto-polish] Modo --dry-run --dual concluído sem colisões.");
      return;
    }

    const settled = await Promise.allSettled(
      tasks.map((t) =>
        executePolishForLesson({
          target: t.target,
          apiKey: t.apiKey,
          baseUrl,
          model: t.model,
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
          `[auto-polish] [${tasks[idx].robotLabel}] Falhou isoladamente (${outcome.reason?.message || outcome.reason}). O outro robô não será afetado.`,
        );
      }
    });

    if (succeeded.length === 0) {
      console.warn("[auto-polish] [Modo Dual] Nenhuma tarefa concluiu neste ciclo; encerrando sem alterações.");
      return;
    }

    persistPolishBatchResults({ state, results: succeeded, skipBuild });
    return;
  }

  // =========================================================================
  // MODO INDIVIDUAL
  // =========================================================================
  const target = queue[0];
  console.log(
    `[auto-polish] Fase 3A (Individual) | Pendentes: ${queue.length} | Pausa anti-429: ${Math.round(pacingMs / 1000)}s`,
  );
  console.log(
    `[auto-polish] Próximo alvo: ${target.subject} / ${target.slug} (deck: ${target.deckKey}, ${target.pageCount} págs, ${target.totalChars} chars)`,
  );

  if (dryRun) {
    console.log("[auto-polish] Modo --dry-run concluído. Top 10 da fila:");
    for (const item of queue.slice(0, 10)) {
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

  const result = await executePolishForLesson({
    target,
    apiKey,
    baseUrl,
    model,
    pacingMs,
    robotLabel: "Revisor 1",
  });

  persistPolishBatchResults({ state, results: [result], skipBuild });
}

main().catch((err) => {
  console.error(`[auto-polish] ERRO: ${err.message}`);
  process.exit(1);
});
