#!/usr/bin/env node
/**
 * curriculum-audit-mcp — Servidor MCP (Model Context Protocol) Stdio JSON-RPC 2.0
 *
 * Radar de Lacunas Curriculares do portal "Tudo em um só lugar" (Ensino Médio +
 * ENEM + UFPR + UEM + UEL + UNIOESTE + FUVEST + UNICAMP).
 *
 * Zero dependências externas (Node.js ESM puro), compatível com Antigravity,
 * Claude Desktop, Cursor e qualquer cliente MCP Stdio.
 */

import {
  addCustomTopics,
  auditAllDisciplines,
  auditDiscipline,
  buildSurgicalGapsQueue,
  exportGapsQueueFile,
  findTermAcrossPortal,
  loadTaxonomy,
  normalizeText,
} from "./engine.mjs";

const SERVER_INFO = {
  name: "curriculum-audit-mcp",
  version: "1.0.0",
};

const SUPPORTED_PROTOCOL_VERSION = "2024-11-05";

const TOOLS = [
  {
    name: "list_disciplines",
    description:
      "Lista todas as matérias monitoradas do Ensino Médio e vestibulares com % de cobertura real, contagem de microassuntos Cobertos, Rasos e Ausentes.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "audit_subject_gaps",
    description:
      "Audita todos os microassuntos canônicos (BNCC/ENEM/UFPR/UEM/FUVEST) de uma matéria específica contra os arquivos .ts reais do portal, classificando em covered, shallow ou missing.",
    inputSchema: {
      type: "object",
      properties: {
        subject: {
          type: "string",
          description: "Slug ou nome da matéria (ex.: geografia, biologia, fisica, historia, sociologia).",
        },
        statusFilter: {
          type: "string",
          enum: ["all", "missing", "shallow", "gaps", "covered"],
          description: "Filtra por status (padrão: gaps = missing + shallow).",
        },
      },
      required: ["subject"],
      additionalProperties: false,
    },
  },
  {
    name: "get_top_gaps",
    description:
      "Retorna a fila priorizada das maiores lacunas curriculares (microassuntos ausentes ou rasos) agrupadas por arquivo .ts alvo em todo o site.",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Quantidade máxima de aulas com lacunas a retornar (padrão: 20).",
        },
        area: {
          type: "string",
          enum: ["humanas", "exatas", "naturezas", "outros"],
          description: "Opcional: filtra por área do conhecimento.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "find_term",
    description:
      "Procura um termo específico (sem distinção de acentos) em todas as 300+ aulas do portal, indicando exatamente em quais arquivos, páginas e trechos ele aparece.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Termo ou expressão a localizar (ex.: fiorde, carnot, apoptose, mais-valia).",
        },
        subject: {
          type: "string",
          description: "Opcional: restringe a busca a uma matéria específica.",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "add_custom_topics",
    description:
      "Adiciona microassuntos personalizados (de editais ou anotações do usuário) à taxonomia rastreada pelo MCP.",
    inputSchema: {
      type: "object",
      properties: {
        subjectSlug: {
          type: "string",
          description: "Slug da matéria (ex.: geografia, biologia, historia).",
        },
        topics: {
          type: "array",
          description: "Lista de novos microassuntos para rastrear.",
          items: {
            type: "object",
            properties: {
              label: { type: "string" },
              targetSlug: { type: "string" },
              terms: { type: "array", items: { type: "string" } },
              priority: { type: "string", enum: ["alta", "media"] },
              exams: { type: "array", items: { type: "string" } },
            },
            required: ["label", "targetSlug"],
          },
        },
      },
      required: ["subjectSlug", "topics"],
      additionalProperties: false,
    },
  },
  {
    name: "export_gaps_queue",
    description:
      "Executa a auditoria completa de todas as matérias e exporta a fila cirúrgica `site/scripts/auto-enrich/curriculum-gaps.json` pronta para os 2 Nemotrons da Fase 3B.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
];

function handleToolCall(name, args = {}) {
  switch (name) {
    case "list_disciplines": {
      const result = auditAllDisciplines();
      return {
        summary: result.summary,
        disciplines: result.disciplines.map((d) => ({
          subjectSlug: d.subjectSlug,
          subjectName: d.subjectName,
          areaId: d.areaId,
          totalTopics: d.totalTopics,
          covered: d.covered,
          shallow: d.shallow,
          missing: d.missing,
          coveragePct: d.coveragePct,
          weightedScorePct: d.weightedScorePct,
        })),
      };
    }

    case "audit_subject_gaps": {
      const needle = normalizeText(args.subject || "");
      const taxonomy = loadTaxonomy();
      const disc = taxonomy.find(
        (d) =>
          normalizeText(d.subjectSlug) === needle ||
          normalizeText(d.subjectName) === needle ||
          normalizeText(d.contentDir).includes(needle),
      );
      if (!disc) {
        return {
          error: `Matéria "${args.subject}" não encontrada. Disponíveis: ${taxonomy
            .map((d) => d.subjectSlug)
            .join(", ")}`,
        };
      }
      const report = auditDiscipline(disc);
      const filter = args.statusFilter || "gaps";
      const filtered = report.items.filter((item) => {
        if (filter === "all") return true;
        if (filter === "gaps") return item.status !== "covered";
        return item.status === filter;
      });
      return {
        subjectSlug: report.subjectSlug,
        subjectName: report.subjectName,
        totalTopics: report.totalTopics,
        covered: report.covered,
        shallow: report.shallow,
        missing: report.missing,
        coveragePct: report.coveragePct,
        statusFilter: filter,
        returnedCount: filtered.length,
        items: filtered,
      };
    }

    case "get_top_gaps": {
      const audit = auditAllDisciplines();
      const q = buildSurgicalGapsQueue(audit);
      let list = q.queue;
      if (args.area) {
        list = list.filter((item) => item.areaId === args.area);
      }
      const limit = Math.max(1, Math.min(100, Number(args.limit) || 20));
      return {
        summary: q.summary,
        totalLessonsWithGaps: list.length,
        topLessons: list.slice(0, limit),
      };
    }

    case "find_term": {
      return findTermAcrossPortal(args.query, args.subject);
    }

    case "add_custom_topics": {
      return addCustomTopics({
        subjectSlug: args.subjectSlug,
        topics: args.topics,
      });
    }

    case "export_gaps_queue": {
      const exported = exportGapsQueueFile();
      return {
        exportedTo: exported.filePath,
        summary: exported.summary,
        lessonsWithGaps: exported.lessonsWithGaps,
        top5: exported.queue.slice(0, 5),
      };
    }

    default:
      throw new Error(`Ferramenta desconhecida: ${name}`);
  }
}

// ============================================================================
// Transporte MCP JSON-RPC 2.0 sobre Stdio (suporta NDJSON e Content-Length)
// ============================================================================

function sendMessage(msg) {
  const json = JSON.stringify(msg);
  process.stdout.write(`${json}\n`);
}

function handleJsonRpc(req) {
  const { id, method, params } = req;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return;
  }

  try {
    if (method === "initialize") {
      sendMessage({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || SUPPORTED_PROTOCOL_VERSION,
          capabilities: {
            tools: {},
          },
          serverInfo: SERVER_INFO,
        },
      });
      return;
    }

    if (method === "ping") {
      sendMessage({ jsonrpc: "2.0", id, result: {} });
      return;
    }

    if (method === "tools/list") {
      sendMessage({
        jsonrpc: "2.0",
        id,
        result: { tools: TOOLS },
      });
      return;
    }

    if (method === "tools/call") {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      const payload = handleToolCall(toolName, toolArgs);
      sendMessage({
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(payload, null, 2),
            },
          ],
          isError: Boolean(payload?.error),
        },
      });
      return;
    }

    if (id !== undefined) {
      sendMessage({
        jsonrpc: "2.0",
        id,
        error: {
          code: -32601,
          message: `Método não suportado: ${method}`,
        },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      sendMessage({
        jsonrpc: "2.0",
        id,
        error: {
          code: -32603,
          message: err?.message || String(err),
        },
      });
    }
  }
}

let buffer = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;

  while (buffer.length > 0) {
    // Suporte opcional a cabeçalho Content-Length (LSP/MCP)
    if (buffer.startsWith("Content-Length:")) {
      const headerEnd = buffer.indexOf("\r\n\r\n");
      if (headerEnd === -1) break;
      const header = buffer.slice(0, headerEnd);
      const lenMatch = header.match(/Content-Length:\s*(\d+)/i);
      if (!lenMatch) {
        buffer = buffer.slice(headerEnd + 4);
        continue;
      }
      const len = Number(lenMatch[1]);
      const bodyStart = headerEnd + 4;
      if (Buffer.byteLength(buffer.slice(bodyStart), "utf8") < len) break;
      const body = buffer.slice(bodyStart, bodyStart + len);
      buffer = buffer.slice(bodyStart + len);
      try {
        handleJsonRpc(JSON.parse(body));
      } catch {
        // ignora frame malformado
      }
      continue;
    }

    // Modo padrão MCP Stdio NDJSON (uma mensagem JSON por linha)
    const nl = buffer.indexOf("\n");
    if (nl === -1) break;
    const line = buffer.slice(0, nl).trim();
    buffer = buffer.slice(nl + 1);
    if (!line) continue;
    try {
      handleJsonRpc(JSON.parse(line));
    } catch {
      // ignora linha vazia ou ruído
    }
  }
});
