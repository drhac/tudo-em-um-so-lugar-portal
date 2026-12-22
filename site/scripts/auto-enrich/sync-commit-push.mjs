/**
 * Publicador direto à prova de conflitos para os pipelines 24h (AUTO_MERGE=true):
 * suporta tanto Fase 1/2 (auto-enrich.yml) quanto Fase 3A (auto-polish.yml).
 *
 * Em vez de abrir PR e sofrer com "Pull Request has merge conflicts" ou
 * "is not mergeable" quando `main` avança durante o ciclo:
 *  1. Captura em memória os arquivos `.ts` modificados + o delta de `state.json`,
 *     `polish-state.json`, `flashcards-data.json` e `auto-enrich-logs.json`;
 *  2. Sincroniza com o `origin/main` mais recente (`git fetch` + `reset --hard`);
 *  3. Reaplica os `.ts` e faz merge semântico (por chave/id) nos JSONs;
 *  4. Dá `git commit` e `git push origin HEAD:main` com até 3 tentativas.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync, execSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");
const STATE_REL = "site/scripts/auto-enrich/state.json";
const POLISH_STATE_REL = "site/scripts/auto-enrich/polish-state.json";
const FLASHCARDS_REL = "site/lib/flashcards-data.json";
const LOGS_REL = "site/lib/auto-enrich-logs.json";
const GAPS_REL = "site/scripts/auto-enrich/curriculum-gaps.json";
const AUDIT_STATUS_REL = "site/lib/curriculum-audit-status.json";
const NEWS_FEED_REL = "site/public/data/atualidades-feed.json";
const MCP_ENGINE_ABS = path.join(REPO_ROOT, "mcp", "curriculum-audit-mcp", "engine.mjs");
const TOPIC_RE = /^site\/lib\/topics\/[^/]+-content\/[^/]+\.ts$/;

function runGit(args, opts = {}) {
  return execFileSync("git", args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...opts,
  }).trim();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function readHeadJson(relPath, fallback) {
  try {
    const raw = runGit(["show", `HEAD:${relPath}`]);
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function main() {
  const commitMsg = (process.env.COMMIT_MSG || "content: atualização automática validada").trim();

  // 1. Captura todos os arquivos .ts de conteúdo modificados
  const porcelain = runGit(["status", "--porcelain"]);
  if (!porcelain) {
    console.log("[sync-push] Nenhuma alteração pendente.");
    return;
  }

  const changedFiles = porcelain
    .split(/\r?\n/)
    .map((line) => line.slice(3).trim())
    .filter(Boolean);

  const topicContents = new Map();
  for (const rel of changedFiles) {
    const norm = rel.replace(/\\/g, "/");
    if (TOPIC_RE.test(norm)) {
      topicContents.set(norm, fs.readFileSync(path.join(REPO_ROOT, norm), "utf8"));
    }
  }

  // 2. Delta de state.json (Fase 1 / Fase 2)
  const headState = readHeadJson(STATE_REL, { enriched: {}, phase2Enriched: {} });
  const currState = readJsonSafe(path.join(REPO_ROOT, STATE_REL), {
    enriched: {},
    phase2Enriched: {},
  });
  const deltaEnriched = {};
  for (const [k, v] of Object.entries(currState.enriched || {})) {
    if (!headState.enriched?.[k]) deltaEnriched[k] = v;
  }
  const deltaPhase2 = {};
  for (const [k, v] of Object.entries(currState.phase2Enriched || {})) {
    if (!headState.phase2Enriched?.[k]) deltaPhase2[k] = v;
  }

  // 3. Delta de polish-state.json (Fase 3A + Fase 3B Caçador de Lacunas)
  const headPolish = readHeadJson(POLISH_STATE_REL, { polished: {}, gapsFilled: {} });
  const currPolish = readJsonSafe(path.join(REPO_ROOT, POLISH_STATE_REL), { polished: {}, gapsFilled: {} });
  const deltaPolished = {};
  for (const [k, v] of Object.entries(currPolish.polished || {})) {
    if (!headPolish.polished?.[k]) deltaPolished[k] = v;
  }
  const deltaGapsFilled = {};
  for (const [k, v] of Object.entries(currPolish.gapsFilled || {})) {
    if (!headPolish.gapsFilled?.[k]) deltaGapsFilled[k] = v;
  }

  // 4. Delta de flashcards-data.json (Fase 3A)
  const headFlash = readHeadJson(FLASHCARDS_REL, { decks: {} });
  const currFlash = readJsonSafe(path.join(REPO_ROOT, FLASHCARDS_REL), { decks: {} });
  const deltaDecks = {};
  for (const [k, v] of Object.entries(currFlash.decks || {})) {
    const prevJson = JSON.stringify(headFlash.decks?.[k] ?? null);
    if (JSON.stringify(v) !== prevJson) deltaDecks[k] = v;
  }

  // 5. Delta de auto-enrich-logs.json
  const headLogs = readHeadJson(LOGS_REL, { entries: [] });
  const currLogs = readJsonSafe(path.join(REPO_ROOT, LOGS_REL), { entries: [] });
  const headLogIds = new Set((headLogs.entries || []).map((e) => e.id));
  const deltaLogEntries = (currLogs.entries || []).filter((e) => e?.id && !headLogIds.has(e.id));

  // 5B. Delta de atualidades-feed.json (Curadoria de Notícias Oficiais)
  const newsFeedChanged = changedFiles.some((f) => f.replace(/\\/g, "/") === NEWS_FEED_REL);
  const currNewsFeed = newsFeedChanged
    ? readJsonSafe(path.join(REPO_ROOT, NEWS_FEED_REL), { items: [], syncRuns: [], updatedAt: null })
    : null;

  console.log(
    `[sync-push] Delta: ${topicContents.size} .ts, +${Object.keys(deltaEnriched).length} F1, +${Object.keys(deltaPhase2).length} F2, +${Object.keys(deltaPolished).length} F3A, +${Object.keys(deltaGapsFilled).length} F3B, +${Object.keys(deltaDecks).length} deck(s), +${deltaLogEntries.length} log(s), newsFeed=${newsFeedChanged}.`,
  );

  // 6. Loop resiliente de sincronização + merge semântico + push direto em main
  runGit(["config", "user.name", "Auto Enrich Bot"]);
  runGit(["config", "user.email", "actions@users.noreply.github.com"]);

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      runGit(["fetch", "origin", "main"]);
      runGit(["reset", "--hard", "origin/main"]);

      const toStage = [];

      for (const [rel, content] of topicContents.entries()) {
        fs.writeFileSync(path.join(REPO_ROOT, rel), content, "utf8");
        toStage.push(rel);
      }

      // Recalcula o placar do Radar Curricular MCP após aplicar os .ts para manter /controle-de-logs/ sempre atualizado!
      if (topicContents.size > 0 && fs.existsSync(MCP_ENGINE_ABS)) {
        try {
          const mcpEngine = await import(pathToFileURL(MCP_ENGINE_ABS).href);
          mcpEngine.exportGapsQueueFile();
          toStage.push(GAPS_REL, AUDIT_STATUS_REL);
        } catch (auditErr) {
          console.warn(`[sync-push] Aviso ao recalcular curriculum-audit-status.json: ${auditErr.message}`);
        }
      }

      if (Object.keys(deltaEnriched).length > 0 || Object.keys(deltaPhase2).length > 0) {
        const latestState = readJsonSafe(path.join(REPO_ROOT, STATE_REL), {
          phase: 1,
          enriched: {},
          phase2Enriched: {},
          lastRunAt: null,
        });
        latestState.enriched = { ...(latestState.enriched || {}), ...deltaEnriched };
        latestState.phase2Enriched = { ...(latestState.phase2Enriched || {}), ...deltaPhase2 };
        if (currState.lastRunAt) latestState.lastRunAt = currState.lastRunAt;
        fs.writeFileSync(
          path.join(REPO_ROOT, STATE_REL),
          `${JSON.stringify(latestState, null, 2)}\n`,
          "utf8",
        );
        toStage.push(STATE_REL);
      }

      if (Object.keys(deltaPolished).length > 0 || Object.keys(deltaGapsFilled).length > 0) {
        const latestPolish = readJsonSafe(path.join(REPO_ROOT, POLISH_STATE_REL), {
          polished: {},
          gapsFilled: {},
          lastRunAt: null,
        });
        latestPolish.polished = { ...(latestPolish.polished || {}), ...deltaPolished };
        latestPolish.gapsFilled = { ...(latestPolish.gapsFilled || {}), ...deltaGapsFilled };
        if (currPolish.lastRunAt) latestPolish.lastRunAt = currPolish.lastRunAt;
        fs.writeFileSync(
          path.join(REPO_ROOT, POLISH_STATE_REL),
          `${JSON.stringify(latestPolish, null, 2)}\n`,
          "utf8",
        );
        toStage.push(POLISH_STATE_REL);
      }

      if (Object.keys(deltaDecks).length > 0) {
        const latestFlash = readJsonSafe(path.join(REPO_ROOT, FLASHCARDS_REL), {
          updatedAt: null,
          decks: {},
        });
        latestFlash.decks = { ...(latestFlash.decks || {}), ...deltaDecks };
        if (currFlash.updatedAt) latestFlash.updatedAt = currFlash.updatedAt;
        fs.writeFileSync(
          path.join(REPO_ROOT, FLASHCARDS_REL),
          `${JSON.stringify(latestFlash, null, 2)}\n`,
          "utf8",
        );
        toStage.push(FLASHCARDS_REL);
      }

      if (deltaLogEntries.length > 0) {
        const latestLogs = readJsonSafe(path.join(REPO_ROOT, LOGS_REL), {
          schedule: currLogs.schedule || "",
          excludedSubjects: currLogs.excludedSubjects || [],
          totalQueueTarget: currLogs.totalQueueTarget || 243,
          lastRunAt: null,
          entries: [],
        });
        if (!Array.isArray(latestLogs.entries)) latestLogs.entries = [];
        const existingIds = new Set(latestLogs.entries.map((e) => e.id));
        for (const entry of deltaLogEntries) {
          if (!existingIds.has(entry.id)) {
            latestLogs.entries.push(entry);
            existingIds.add(entry.id);
          }
        }
        if (currLogs.schedule) latestLogs.schedule = currLogs.schedule;
        if (currLogs.lastRunAt) latestLogs.lastRunAt = currLogs.lastRunAt;
        fs.writeFileSync(
          path.join(REPO_ROOT, LOGS_REL),
          `${JSON.stringify(latestLogs, null, 2)}\n`,
          "utf8",
        );
        toStage.push(LOGS_REL);
      }

      if (currNewsFeed) {
        const latestNews = readJsonSafe(path.join(REPO_ROOT, NEWS_FEED_REL), {
          items: [],
          syncRuns: [],
          updatedAt: null,
        });
        const mergedMap = new Map();
        for (const it of latestNews.items || []) {
          if (it?.id) mergedMap.set(it.id, it);
        }
        for (const it of currNewsFeed.items || []) {
          if (it?.id && !mergedMap.has(it.id)) mergedMap.set(it.id, it);
        }
        const cutoff90dMs = Date.now() - 90 * 24 * 60 * 60 * 1000;
        const mergedItems = Array.from(mergedMap.values())
          .filter((it) => {
            const ts = Date.parse(it?.publishedAt || "");
            return !Number.isFinite(ts) || ts >= cutoff90dMs;
          })
          .sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""))
          .slice(0, 3500);

        const runSeen = new Set();
        const mergedRuns = [...(currNewsFeed.syncRuns || []), ...(latestNews.syncRuns || [])]
          .filter((r) => {
            const key = r?.checkedAt || "";
            if (!key || runSeen.has(key)) return false;
            runSeen.add(key);
            return true;
          })
          .sort((a, b) => (b.checkedAt || "").localeCompare(a.checkedAt || ""))
          .slice(0, 20);

        const nextNews = {
          items: mergedItems,
          syncRuns: mergedRuns,
          updatedAt: currNewsFeed.updatedAt || latestNews.updatedAt || null,
        };
        fs.mkdirSync(path.dirname(path.join(REPO_ROOT, NEWS_FEED_REL)), { recursive: true });
        fs.writeFileSync(
          path.join(REPO_ROOT, NEWS_FEED_REL),
          `${JSON.stringify(nextNews, null, 2)}\n`,
          "utf8",
        );
        toStage.push(NEWS_FEED_REL);
      }

      if (toStage.length === 0) {
        console.log("[sync-push] Nenhuma diferença nova para commitar.");
        return;
      }

      runGit(["add", "--", ...toStage]);

      try {
        execSync("git diff --cached --quiet", { cwd: REPO_ROOT });
        console.log("[sync-push] Nenhuma diferença nova após merge semântico. Encerrando limpo.");
        return;
      } catch {
        // Há mudanças staged — prosseguir
      }

      runGit(["commit", "-m", commitMsg]);
      runGit(["push", "origin", "HEAD:main"]);
      console.log(`[sync-push] Push direto em main concluído com sucesso na tentativa ${attempt}/3!`);
      return;
    } catch (err) {
      const msg = err?.stderr ? String(err.stderr).trim() : err.message;
      console.warn(`[sync-push] Tentativa ${attempt}/3 falhou (${msg.slice(0, 220)}).`);
      if (attempt < 3) {
        await sleep(4000);
      } else {
        throw new Error(`Falha ao sincronizar e publicar em main após 3 tentativas: ${msg}`);
      }
    }
  }
}

main().catch((err) => {
  console.error(`[sync-push] ERRO: ${err.message}`);
  process.exit(1);
});
