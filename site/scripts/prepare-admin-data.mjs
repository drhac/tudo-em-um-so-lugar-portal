import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.resolve(__dirname, "..");
const OUT_DIR = path.join(SITE_DIR, "out");
const ADMIN_DATA_DIR = path.join(OUT_DIR, "admin-data");

function readJsonSafe(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function walkStats(dir) {
  let htmlPages = 0;
  let totalBytes = 0;
  let totalFiles = 0;
  if (!fs.existsSync(dir)) return { htmlPages, totalBytes, totalFiles };

  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "admin-data") continue;
        stack.push(fullPath);
      } else if (entry.isFile()) {
        totalFiles += 1;
        totalBytes += fs.statSync(fullPath).size;
        if (entry.name.endsWith(".html")) htmlPages += 1;
      }
    }
  }
  return { htmlPages, totalBytes, totalFiles };
}

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.warn("[prepare-admin-data] Pasta site/out não encontrada — pulando.");
    return;
  }

  fs.mkdirSync(ADMIN_DATA_DIR, { recursive: true });

  const logsSrc = path.join(SITE_DIR, "lib", "auto-enrich-logs.json");
  const auditSrc = path.join(SITE_DIR, "lib", "curriculum-audit-status.json");
  const flashcardsSrc = path.join(SITE_DIR, "lib", "flashcards-data.json");
  const stateSrc = path.join(SITE_DIR, "scripts", "auto-enrich", "state.json");
  const polishStateSrc = path.join(SITE_DIR, "scripts", "auto-enrich", "polish-state.json");

  if (fs.existsSync(logsSrc)) {
    fs.copyFileSync(logsSrc, path.join(ADMIN_DATA_DIR, "auto-enrich-logs.json"));
  }
  if (fs.existsSync(auditSrc)) {
    fs.copyFileSync(auditSrc, path.join(ADMIN_DATA_DIR, "curriculum-audit-status.json"));
  }

  const logsData = readJsonSafe(logsSrc, { entries: [], lastRunAt: null, totalQueueTarget: 243 });
  const auditData = readJsonSafe(auditSrc, null);
  const flashcardsData = readJsonSafe(flashcardsSrc, { decks: {} });
  const stateData = readJsonSafe(stateSrc, { enriched: {}, phase2Enriched: {} });
  const polishData = readJsonSafe(polishStateSrc, { polished: {}, gapsFilled: {} });

  const decks = flashcardsData?.decks && typeof flashcardsData.decks === "object"
    ? Object.values(flashcardsData.decks)
    : [];
  const flashcardsTotalCards = decks.reduce((sum, deck) => {
    if (Array.isArray(deck)) return sum + deck.length;
    if (deck && Array.isArray(deck.cards)) return sum + deck.cards.length;
    return sum;
  }, 0);

  const stats = walkStats(OUT_DIR);

  const manifest = {
    builtAt: new Date().toISOString(),
    totalHtmlPages: stats.htmlPages,
    totalStaticFiles: stats.totalFiles,
    outSizeMb: Number((stats.totalBytes / (1024 * 1024)).toFixed(1)),
    flashcardsDecksCount: decks.length,
    flashcardsTotalCards,
    automation: {
      schedule: logsData?.schedule || "",
      lastRunAt: logsData?.lastRunAt || null,
      totalQueueTarget: logsData?.totalQueueTarget || 243,
      totalLogEntries: Array.isArray(logsData?.entries) ? logsData.entries.length : 0,
      phase1Count: Object.keys(stateData?.enriched || {}).length,
      phase2Count: Object.keys(stateData?.phase2Enriched || {}).length,
      phase3ACount: Object.keys(polishData?.polished || {}).length,
      phase3BCount: Object.keys(polishData?.gapsFilled || {}).length,
    },
    curriculumSummary: auditData?.summary || null,
  };

  fs.writeFileSync(
    path.join(ADMIN_DATA_DIR, "portal-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );

  console.log(
    `[prepare-admin-data] OK: ${manifest.totalHtmlPages} HTML (${manifest.outSizeMb} MB), ${manifest.automation.totalLogEntries} logs, ${manifest.flashcardsTotalCards} flashcards → out/admin-data/`,
  );
}

main();
