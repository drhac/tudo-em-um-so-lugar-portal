#!/usr/bin/env node
/**
 * CLI de Auditoria Curricular do `curriculum-audit-mcp`.
 * Uso:
 *   node mcp/curriculum-audit-mcp/audit-cli.mjs            # Relatório resumido + exporta curriculum-gaps.json
 *   node mcp/curriculum-audit-mcp/audit-cli.mjs --subject geografia
 *   node mcp/curriculum-audit-mcp/audit-cli.mjs --find fiorde
 */

import {
  auditAllDisciplines,
  auditDiscipline,
  exportGapsQueueFile,
  findTermAcrossPortal,
  loadTaxonomy,
  normalizeText,
} from "./engine.mjs";

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i !== -1 ? args[i + 1] : null;
};

const findQuery = getArg("--find");
const subjectArg = getArg("--subject");
const noExport = args.includes("--no-export");

if (findQuery) {
  const res = findTermAcrossPortal(findQuery, subjectArg);
  console.log(
    `[curriculum-audit] Termo "${res.query}": ${res.totalMatches} ocorrências em ${res.lessonsMatched} aula(s).`,
  );
  for (const hit of res.hits.slice(0, 15)) {
    console.log(`  - ${hit.relPath} (${hit.count}x)`);
    for (const ph of hit.pages.slice(0, 2)) {
      console.log(`      p.${ph.page} (${ph.count}x): ${ph.excerpt}`);
    }
  }
  process.exit(0);
}

if (subjectArg) {
  const needle = normalizeText(subjectArg);
  const disc = loadTaxonomy().find(
    (d) =>
      normalizeText(d.subjectSlug) === needle ||
      normalizeText(d.subjectName) === needle,
  );
  if (!disc) {
    console.error(`Matéria não encontrada: ${subjectArg}`);
    process.exit(1);
  }
  const rep = auditDiscipline(disc);
  console.log(
    `=== ${rep.subjectName}: ${rep.coveragePct}% coberto (${rep.covered} ✅ | ${rep.shallow} ⚠️ raso | ${rep.missing} ❌ ausente | total ${rep.totalTopics}) ===`,
  );
  for (const item of rep.items.filter((i) => i.status !== "covered")) {
    const icon = item.status === "missing" ? "❌" : "⚠️";
    console.log(
      `  ${icon} [${item.priority}] ${item.label} -> ${item.targetSlug} (${item.occurrences}x)`,
    );
  }
  process.exit(0);
}

const exported = noExport ? null : exportGapsQueueFile();
const full = auditAllDisciplines();

console.log(
  `\n=== AUDITORIA CURRICULAR COMPLETA (BNCC · ENEM · UFPR · UEM · UEL · FUVEST · UNICAMP) ===`,
);
console.log(
  `Total: ${full.summary.totalMicroTopics} microassuntos em ${full.summary.totalDisciplines} matérias | Cobertos: ${full.summary.covered} (${full.summary.coveragePct}%) | Rasos: ${full.summary.shallow} | Ausentes: ${full.summary.missing}\n`,
);

for (const d of full.disciplines) {
  const barLen = 16;
  const filled = Math.round((d.coveragePct / 100) * barLen);
  const bar = "█".repeat(filled) + "░".repeat(barLen - filled);
  console.log(
    `  ${d.subjectName.padEnd(18)} ${bar} ${String(d.coveragePct).padStart(3)}%  (✅ ${String(d.covered).padStart(2)} | ⚠️ ${String(d.shallow).padStart(2)} | ❌ ${String(d.missing).padStart(2)} / ${d.totalTopics})`,
  );
}

if (exported) {
  console.log(
    `\nFila cirúrgica exportada: ${exported.lessonsWithGaps} aulas com lacunas em ${exported.filePath}`,
  );
  console.log("Top 10 aulas prioritárias para os 2 Nemotrons (Fase 3B):");
  for (const item of exported.queue.slice(0, 10)) {
    const missNames = item.missing.map((m) => m.label).slice(0, 4).join(", ");
    const shalNames = item.shallow.map((m) => m.label).slice(0, 3).join(", ");
    console.log(
      `  - ${item.key} (score ${item.priorityScore} | ❌ ${item.missing.length} | ⚠️ ${item.shallow.length})${missNames ? ` | Ausentes: ${missNames}` : ""}${shalNames ? ` | Rasos: ${shalNames}` : ""}`,
    );
  }
}
