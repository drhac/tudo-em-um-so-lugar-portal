/**
 * Motor de Auditoria Curricular (curriculum-audit-mcp)
 *
 * Lê todas as aulas reais em `site/lib/topics/*-content/*.ts`, cruza contra a árvore
 * granular de microassuntos (BNCC + ENEM + UFPR + UEM + UEL + UNIOESTE + FUVEST + UNICAMP)
 * e classifica objetivamente cada microassunto em:
 *   - "covered" (Coberto: aparece em título ##/### ou >= 3 menções com explicação consistente)
 *   - "shallow" (Raso: citado apenas de passagem, 1-2 menções curtas)
 *   - "missing" (Ausente: zero ocorrências no alvo ou na matéria)
 *
 * 100% zero-dependências externas (Node.js ESM puro) — roda tanto como servidor MCP local
 * quanto em scripts/CI do GitHub Actions para alimentar os 2 Nemotrons (Fase 3B).
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, "..", "..");
export const TOPICS_ROOT = process.env.TOPICS_ROOT
  ? path.resolve(process.env.TOPICS_ROOT)
  : path.join(REPO_ROOT, "site", "lib", "topics");
export const TAXONOMY_DIR = path.join(__dirname, "taxonomy");
export const CUSTOM_TAXONOMY_FILE = path.join(TAXONOMY_DIR, "custom-topics.json");
export const GAPS_QUEUE_FILE = path.join(
  REPO_ROOT,
  "site",
  "scripts",
  "auto-enrich",
  "curriculum-gaps.json",
);
export const SITE_AUDIT_STATUS_FILE = path.join(
  REPO_ROOT,
  "site",
  "lib",
  "curriculum-audit-status.json",
);

export function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildTermRegex(term) {
  const norm = normalizeText(term).trim();
  if (!norm) return null;
  // Usa fronteira de palavra suave para termos curtos (evita "ar" bater dentro de "para")
  const pattern = norm.length <= 4 ? `(?<![a-z0-9])${escapeRegex(norm)}(?![a-z0-9])` : escapeRegex(norm);
  return new RegExp(pattern, "g");
}

export function loadTaxonomy() {
  const bySlug = new Map();
  if (!fs.existsSync(TAXONOMY_DIR)) return [];

  const files = fs
    .readdirSync(TAXONOMY_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort((a, b) => {
      // Carrega custom-topics.json por último para acrescentar às disciplinas existentes
      if (a === "custom-topics.json") return 1;
      if (b === "custom-topics.json") return -1;
      return a.localeCompare(b);
    });

  for (const file of files) {
    const full = path.join(TAXONOMY_DIR, file);
    try {
      const data = JSON.parse(fs.readFileSync(full, "utf8"));
      const list = Array.isArray(data?.disciplines) ? data.disciplines : [];
      for (const disc of list) {
        if (!disc?.subjectSlug || !Array.isArray(disc.topics)) continue;
        const existing = bySlug.get(disc.subjectSlug);
        if (!existing) {
          bySlug.set(disc.subjectSlug, {
            subjectSlug: disc.subjectSlug,
            subjectName: disc.subjectName || disc.subjectSlug,
            areaId: disc.areaId || "outros",
            contentDir: disc.contentDir,
            topics: [...disc.topics],
          });
        } else {
          const seenIds = new Set(existing.topics.map((t) => t.id));
          for (const t of disc.topics) {
            if (t?.id && !seenIds.has(t.id)) {
              existing.topics.push(t);
              seenIds.add(t.id);
            }
          }
        }
      }
    } catch (err) {
      console.error(`[curriculum-audit] Erro ao ler ${file}: ${err.message}`);
    }
  }

  return Array.from(bySlug.values());
}

function parseLessonFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  try {
    // Suporta tanto `export default { pages, credits }` quanto `const pages = [...]; export default { pages, credits }`
    const transformed = raw
      .replace(/^\s*import\s+[\s\S]*?;\s*$/gm, "")
      .replace(/\bexport\s+default\b/, "module.exports =");
    const sandbox = { module: { exports: null }, exports: {} };
    vm.runInNewContext(transformed, sandbox);
    const obj = sandbox.module.exports;
    if (!obj || !Array.isArray(obj.pages)) return null;
    return obj;
  } catch {
    return null;
  }
}

export function loadSubjectLessons(contentDir) {
  const fullDir = path.join(TOPICS_ROOT, contentDir);
  const lessons = new Map();
  if (!fs.existsSync(fullDir)) return lessons;

  for (const file of fs.readdirSync(fullDir)) {
    if (!file.endsWith(".ts")) continue;
    const slug = file.replace(/\.ts$/, "");
    const filePath = path.join(fullDir, file);
    const parsed = parseLessonFile(filePath);
    if (!parsed) continue;

    const cleanPages = parsed.pages.map((p) =>
      String(p || "")
        .replace(
          /^## (?:Créditos|Créditos e fontes|Fontes e créditos|Referências bibliográficas)\s*\n([\s\S]*?)(?=\n## |$)/gmi,
          "",
        )
        .trim(),
    );

    const fullText = cleanPages.join("\n\n");
    const headings = cleanPages.flatMap((p) =>
      [...p.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim()),
    );

    lessons.set(slug, {
      slug,
      filePath,
      relPath: path.relative(REPO_ROOT, filePath).replace(/\\/g, "/"),
      pages: cleanPages,
      fullText,
      normText: normalizeText(fullText),
      normHeadings: headings.map(normalizeText),
      rawHeadings: headings,
      charCount: fullText.length,
    });
  }

  return lessons;
}

function evaluateTopicAgainstLesson(topic, lesson) {
  if (!lesson) {
    return {
      occurrences: 0,
      inHeading: false,
      dedicatedParagraphChars: 0,
      excerpt: null,
    };
  }

  let occurrences = 0;
  let inHeading = false;
  let firstMatchIdx = -1;
  let maxBlockLen = 0;

  const terms = Array.isArray(topic.terms) && topic.terms.length > 0 ? topic.terms : [topic.label];
  const regexes = terms.map(buildTermRegex).filter(Boolean);

  for (const h of lesson.normHeadings) {
    if (regexes.some((re) => {
      re.lastIndex = 0;
      return re.test(h);
    })) {
      inHeading = true;
      break;
    }
  }

  for (const re of regexes) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(lesson.normText)) !== null) {
      occurrences++;
      if (firstMatchIdx === -1) firstMatchIdx = m.index;
    }
  }

  // Mede o maior parágrafo/seção que contém o termo (diferencia menção em lista rasa de explicação real)
  if (occurrences > 0) {
    const blocks = lesson.fullText.split(/\n\s*\n/);
    for (const block of blocks) {
      const nb = normalizeText(block);
      const hit = regexes.some((re) => {
        re.lastIndex = 0;
        return re.test(nb);
      });
      if (hit) {
        // Ignora tabelas puras ou listas de 1 linha ao medir profundidade explicativa
        const isPureTable = block.trim().startsWith("|");
        const weight = isPureTable ? Math.floor(block.length * 0.4) : block.length;
        if (weight > maxBlockLen) maxBlockLen = weight;
      }
    }
  }

  let excerpt = null;
  if (firstMatchIdx !== -1) {
    const start = Math.max(0, firstMatchIdx - 60);
    const end = Math.min(lesson.fullText.length, firstMatchIdx + 140);
    excerpt = lesson.fullText.slice(start, end).replace(/\s+/g, " ").trim();
  }

  return {
    occurrences,
    inHeading,
    dedicatedParagraphChars: maxBlockLen,
    excerpt,
  };
}

function classifyTopicScore({ occurrences, inHeading, dedicatedParagraphChars }) {
  if (occurrences === 0) return "missing";
  // Coberto se: tem título próprio ##/### (com texto razoável) OU >= 3 ocorrências com explicação substantiva (>= 260 chars)
  if (inHeading && dedicatedParagraphChars >= 180) return "covered";
  if (occurrences >= 3 && dedicatedParagraphChars >= 260) return "covered";
  if (occurrences >= 2 && dedicatedParagraphChars >= 420) return "covered";
  return "shallow";
}

export function auditDiscipline(discipline) {
  const lessons = loadSubjectLessons(discipline.contentDir);
  const items = [];
  let covered = 0;
  let shallow = 0;
  let missing = 0;

  for (const topic of discipline.topics) {
    const targetLesson = lessons.get(topic.targetSlug) || null;
    let best = evaluateTopicAgainstLesson(topic, targetLesson);
    let foundInSlug = targetLesson ? topic.targetSlug : null;

    // Se ausente ou raso no slug-alvo, verifica também se já está coberto em outra aula da mesma matéria
    let status = classifyTopicScore(best);
    if (status !== "covered") {
      for (const [slug, otherLesson] of lessons.entries()) {
        if (slug === topic.targetSlug) continue;
        const alt = evaluateTopicAgainstLesson(topic, otherLesson);
        const altStatus = classifyTopicScore(alt);
        if (
          altStatus === "covered" ||
          (status === "missing" && altStatus === "shallow") ||
          (altStatus === status && alt.occurrences > best.occurrences)
        ) {
          best = alt;
          status = altStatus;
          foundInSlug = slug;
          if (status === "covered") break;
        }
      }
    }

    if (status === "covered") covered++;
    else if (status === "shallow") shallow++;
    else missing++;

    items.push({
      id: topic.id,
      label: topic.label,
      status,
      priority: topic.priority || "media",
      exams: topic.exams || ["ENEM"],
      terms: topic.terms || [topic.label],
      targetSlug: topic.targetSlug,
      targetFile: targetLesson
        ? targetLesson.relPath
        : `site/lib/topics/${discipline.contentDir}/${topic.targetSlug}.ts`,
      foundInSlug: best.occurrences > 0 ? foundInSlug : null,
      occurrences: best.occurrences,
      inHeading: best.inHeading,
      maxBlockChars: best.dedicatedParagraphChars,
      excerpt: best.excerpt,
    });
  }

  const total = items.length;
  const coveragePct = total > 0 ? Math.round((covered / total) * 100) : 100;
  const weightedScorePct =
    total > 0 ? Math.round(((covered + shallow * 0.4) / total) * 100) : 100;

  return {
    subjectSlug: discipline.subjectSlug,
    subjectName: discipline.subjectName,
    areaId: discipline.areaId,
    contentDir: discipline.contentDir,
    totalTopics: total,
    covered,
    shallow,
    missing,
    coveragePct,
    weightedScorePct,
    items,
  };
}

export function auditAllDisciplines() {
  const taxonomy = loadTaxonomy();
  const reports = taxonomy.map(auditDiscipline);

  const summary = {
    generatedAt: new Date().toISOString(),
    totalDisciplines: reports.length,
    totalMicroTopics: reports.reduce((s, r) => s + r.totalTopics, 0),
    covered: reports.reduce((s, r) => s + r.covered, 0),
    shallow: reports.reduce((s, r) => s + r.shallow, 0),
    missing: reports.reduce((s, r) => s + r.missing, 0),
    coveragePct: 0,
  };
  summary.coveragePct =
    summary.totalMicroTopics > 0
      ? Math.round((summary.covered / summary.totalMicroTopics) * 100)
      : 100;

  return { summary, disciplines: reports };
}

/**
 * Agrupa todas as lacunas (missing + shallow) por arquivo-alvo (.ts) e prioriza
 * aulas com maior número de lacunas de prioridade "alta" — gera a fila cirúrgica
 * consumida diretamente pelos 2 Nemotrons na Fase 3B!
 */
export function buildSurgicalGapsQueue(auditResult) {
  const byLessonKey = new Map();

  for (const disc of auditResult.disciplines) {
    for (const item of disc.items) {
      if (item.status === "covered") continue;
      const key = `${disc.contentDir}/${item.targetSlug}`;
      if (!byLessonKey.has(key)) {
        byLessonKey.set(key, {
          key,
          subjectSlug: disc.subjectSlug,
          subject: disc.subjectName,
          areaId: disc.areaId,
          dir: disc.contentDir,
          slug: item.targetSlug,
          targetFile: item.targetFile,
          missing: [],
          shallow: [],
          priorityScore: 0,
        });
      }
      const bucket = byLessonKey.get(key);
      const entry = {
        id: item.id,
        label: item.label,
        terms: item.terms,
        priority: item.priority,
        exams: item.exams,
        occurrences: item.occurrences,
      };
      if (item.status === "missing") {
        bucket.missing.push(entry);
        bucket.priorityScore += item.priority === "alta" ? 5 : 3;
      } else {
        bucket.shallow.push(entry);
        bucket.priorityScore += item.priority === "alta" ? 2 : 1;
      }
    }
  }

  const queue = Array.from(byLessonKey.values()).sort(
    (a, b) =>
      b.priorityScore - a.priorityScore ||
      b.missing.length - a.missing.length ||
      a.key.localeCompare(b.key),
  );

  const disciplinesSummary = auditResult.disciplines.map((d) => ({
    subjectSlug: d.subjectSlug,
    subjectName: d.subjectName,
    areaId: d.areaId,
    totalTopics: d.totalTopics,
    covered: d.covered,
    shallow: d.shallow,
    missing: d.missing,
    coveragePct: d.coveragePct,
  }));

  return {
    generatedAt: auditResult.summary.generatedAt,
    summary: auditResult.summary,
    disciplines: disciplinesSummary,
    lessonsWithGaps: queue.length,
    queue,
  };
}

export function exportGapsQueueFile() {
  const audit = auditAllDisciplines();
  const payload = buildSurgicalGapsQueue(audit);
  const serialized = `${JSON.stringify(payload, null, 2)}\n`;
  fs.mkdirSync(path.dirname(GAPS_QUEUE_FILE), { recursive: true });
  fs.writeFileSync(GAPS_QUEUE_FILE, serialized, "utf8");
  fs.mkdirSync(path.dirname(SITE_AUDIT_STATUS_FILE), { recursive: true });
  fs.writeFileSync(SITE_AUDIT_STATUS_FILE, serialized, "utf8");
  return { filePath: GAPS_QUEUE_FILE, siteStatusPath: SITE_AUDIT_STATUS_FILE, ...payload };
}

export function findTermAcrossPortal(query, subjectFilter) {
  const normQ = normalizeText(query).trim();
  if (!normQ) return { query, totalMatches: 0, hits: [] };

  const re = buildTermRegex(normQ);
  const dirs = fs
    .readdirSync(TOPICS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.endsWith("-content"))
    .map((d) => d.name)
    .sort();

  const hits = [];
  let totalMatches = 0;

  let resolvedDirFilter = null;
  if (subjectFilter) {
    const nf = normalizeText(subjectFilter);
    const disc = loadTaxonomy().find(
      (d) =>
        normalizeText(d.subjectSlug) === nf ||
        normalizeText(d.subjectName) === nf ||
        normalizeText(d.contentDir).includes(nf),
    );
    resolvedDirFilter = disc ? disc.contentDir : nf;
  }

  for (const dir of dirs) {
    if (resolvedDirFilter) {
      if (dir !== resolvedDirFilter && !normalizeText(dir).includes(resolvedDirFilter)) continue;
    }
    const lessons = loadSubjectLessons(dir);
    for (const [slug, lesson] of lessons.entries()) {
      re.lastIndex = 0;
      const matches = [...lesson.normText.matchAll(re)];
      if (matches.length === 0) continue;

      totalMatches += matches.length;
      const pageHits = [];
      lesson.pages.forEach((p, idx) => {
        re.lastIndex = 0;
        const pm = [...normalizeText(p).matchAll(re)];
        if (pm.length > 0) {
          const first = pm[0].index ?? 0;
          const start = Math.max(0, first - 50);
          const end = Math.min(p.length, first + 120);
          pageHits.push({
            page: idx + 1,
            count: pm.length,
            excerpt: p.slice(start, end).replace(/\s+/g, " ").trim(),
          });
        }
      });

      hits.push({
        contentDir: dir,
        slug,
        relPath: lesson.relPath,
        count: matches.length,
        pages: pageHits,
      });
    }
  }

  hits.sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
  return { query, totalMatches, lessonsMatched: hits.length, hits: hits.slice(0, 40) };
}

export function addCustomTopics({ subjectSlug, subjectName, areaId, contentDir, topics }) {
  if (!subjectSlug || !Array.isArray(topics) || topics.length === 0) {
    throw new Error("Informe subjectSlug e uma lista não-vazia de topics.");
  }

  let current = { disciplines: [] };
  if (fs.existsSync(CUSTOM_TAXONOMY_FILE)) {
    try {
      current = JSON.parse(fs.readFileSync(CUSTOM_TAXONOMY_FILE, "utf8"));
      if (!Array.isArray(current.disciplines)) current.disciplines = [];
    } catch {
      current = { disciplines: [] };
    }
  }

  // Encontra metadados da disciplina na taxonomia base caso não informados
  const existingAll = loadTaxonomy();
  const baseDisc = existingAll.find((d) => d.subjectSlug === subjectSlug);

  let targetDisc = current.disciplines.find((d) => d.subjectSlug === subjectSlug);
  if (!targetDisc) {
    targetDisc = {
      subjectSlug,
      subjectName: subjectName || baseDisc?.subjectName || subjectSlug,
      areaId: areaId || baseDisc?.areaId || "outros",
      contentDir: contentDir || baseDisc?.contentDir || `${subjectSlug}-content`,
      topics: [],
    };
    current.disciplines.push(targetDisc);
  }

  const seenIds = new Set(targetDisc.topics.map((t) => t.id));
  const added = [];
  for (const raw of topics) {
    const label = String(raw.label || "").trim();
    const targetSlug = String(raw.targetSlug || "").trim();
    if (!label || !targetSlug) continue;
    const id =
      raw.id ||
      `custom-${normalizeText(label)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`;
    if (seenIds.has(id)) continue;
    const normalized = {
      id,
      label,
      targetSlug,
      terms:
        Array.isArray(raw.terms) && raw.terms.length > 0
          ? raw.terms.map((t) => String(t).trim()).filter(Boolean)
          : [label.toLowerCase()],
      priority: raw.priority === "alta" ? "alta" : "media",
      exams: Array.isArray(raw.exams) && raw.exams.length > 0 ? raw.exams : ["ENEM", "UFPR", "UEM"],
    };
    targetDisc.topics.push(normalized);
    seenIds.add(id);
    added.push(normalized);
  }

  fs.mkdirSync(TAXONOMY_DIR, { recursive: true });
  fs.writeFileSync(CUSTOM_TAXONOMY_FILE, `${JSON.stringify(current, null, 2)}\n`, "utf8");
  return { addedCount: added.length, added, filePath: CUSTOM_TAXONOMY_FILE };
}
