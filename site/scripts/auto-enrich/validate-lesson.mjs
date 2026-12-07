/**
 * Validador rigoroso de conteúdo para o parser LessonReader (LEIA-PRIMEIRO.md)
 * + Detector anti-duplicação para o Modo Enciclopédia (Fase 2).
 * Garante que nenhuma geração automática introduza sintaxe quebrada, HTML,
 * marcações proibidas, textos rasos ou conteúdo repetido entre páginas.
 */

export function sanitizeMarkdown(raw) {
  let text = String(raw ?? "").replace(/\r\n/g, "\n").trim();

  // Remove eventuais blocos <think>...</think> de modelos com raciocínio interno
  text = text.replace(/<think>[\s\S]*?<\/think>\s*/gi, "").trim();

  // Remove cercas de bloco de código caso o modelo envolva a resposta em ```markdown
  text = text.replace(/^```(?:markdown|md|text)?\s*\n/i, "").replace(/\n```\s*$/i, "").trim();

  // Converte # isolado no topo em ## (apenas Página 1 usa #)
  text = text.replace(/^#\s+/gm, "## ");

  // Converte #### em ### (LessonReader só suporta #, ##, ###)
  text = text.replace(/^#{4,6}\s+/gm, "### ");

  // Remove réguas horizontais soltas (--- ou ***)
  text = text.replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, "");

  // Remove citações em bloco "> " mantendo o texto
  text = text.replace(/^>\s?/gm, "");

  // Remove crases inline (`termo`) preservando o texto
  text = text.replace(/`([^`\n]+)`/g, "$1");

  // Converte itálico de asterisco simples (*termo*) em aspas tipográficas “termo”
  // evitando tocar em **negrito** ou listas "- "
  text = text.replace(/(^|[^\w*])\*([^*\n]{2,80})\*(?!\*)/g, "$1“$2”");

  // Remove excesso de linhas em branco consecutivas
  text = text.replace(/\n{3,}/g, "\n\n").trim();

  return text;
}

function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wordSet(str) {
  const stop = new Set([
    "de", "da", "do", "das", "dos", "e", "em", "na", "no", "nas", "nos",
    "a", "o", "as", "os", "um", "uma", "para", "por", "com", "sem", "sobre",
    "que", "como", "se", "ao", "aos", "ou", "entre", "mais", "sua", "seu",
  ]);
  return new Set(
    normalizeText(str)
      .split(" ")
      .filter((w) => w.length >= 3 && !stop.has(w)),
  );
}

function jaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const w of setA) {
    if (setB.has(w)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function extractHeadings(markdown) {
  const h2 = [];
  const h3 = [];
  for (const line of String(markdown || "").split("\n")) {
    const m2 = line.match(/^##\s+(.+)$/);
    if (m2) h2.push(m2[1].trim());
    const m3 = line.match(/^###\s+(.+)$/);
    if (m3) h3.push(m3[1].trim());
  }
  return { h2, h3 };
}

function extractParagraphs(markdown) {
  return String(markdown || "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length >= 90 && !/^(?:#|\||Fórmula:)/.test(b));
}

/**
 * Gera um inventário compacto de tudo o que já existe nas páginas da aula,
 * usado para orientar o Arquiteto e o Escritor sem gastar tokens desnecessários.
 */
export function buildExistingInventory(pages) {
  const allH2 = [];
  const allH3 = [];
  const boldTerms = new Set();

  pages.forEach((p, idx) => {
    const { h2, h3 } = extractHeadings(p);
    h2.forEach((t) => allH2.push(`P${idx + 1}: ${t}`));
    h3.forEach((t) => allH3.push(`P${idx + 1}: ${t}`));
    const matches = String(p).matchAll(/\*\*([^*\n]{3,55})\*\*/g);
    for (const m of matches) {
      if (boldTerms.size < 45) boldTerms.add(m[1].trim());
    }
  });

  return {
    h2List: allH2,
    h3List: allH3,
    boldTerms: Array.from(boldTerms),
    compactText: [
      `Seções ## já existentes (${allH2.length}):`,
      ...allH2.slice(0, 35).map((h) => `- ${h}`),
      allH3.length > 0
        ? `\nSubseções ### já existentes:\n${allH3.slice(0, 35).map((h) => `- ${h}`).join("\n")}`
        : "",
      boldTerms.size > 0
        ? `\nTermos-chave já abordados: ${Array.from(boldTerms).slice(0, 35).join(", ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function validateNewPage(pageText, options = {}) {
  const {
    minChars = 2200,
    maxChars = 14500,
    requireOrderedList = true,
    existingPages = [],
  } = options;

  const errors = [];
  const text = String(pageText ?? "").trim();

  if (text.length < minChars) {
    errors.push(`Página nova muito curta (${text.length} caracteres; mínimo exigido: ${minChars}).`);
  }
  if (text.length > maxChars) {
    errors.push(`Página nova excessivamente longa (${text.length} caracteres; máximo: ${maxChars}).`);
  }
  if (/Conteúdo em breve/i.test(text)) {
    errors.push('Contém texto proibido "Conteúdo em breve".');
  }
  if (/^#{4,}\s/m.test(text)) {
    errors.push("Contém título nível #### ou superior (proibido no LessonReader).");
  }
  if (/`/.test(text)) {
    errors.push("Contém crase/backtick (proibido no LessonReader).");
  }
  if (/<(?:div|span|script|iframe|style|table|p|br|h[1-6])\b/i.test(text)) {
    errors.push("Contém tag HTML bruta (proibido no LessonReader).");
  }

  const { h2: newH2 } = extractHeadings(text);
  const h2Count = newH2.length;
  if (h2Count < 3) {
    errors.push(`Poucas seções ## (${h2Count}; mínimo: 3).`);
  }

  const hasTable = /^\|.+\|\s*\n\|[\s:-]+\|/m.test(text);
  if (!hasTable) {
    errors.push("Faltou tabela comparativa/resumo em Markdown (|...|).");
  }

  if (requireOrderedList) {
    const hasOrderedList = /^1\.\s+.+/m.test(text);
    if (!hasOrderedList) {
      errors.push("Faltou lista numerada (1. ...) para exemplos resolvidos passo a passo.");
    }
  }

  // Validação anti-duplicação rigorosa contra todas as páginas já existentes na aula
  if (Array.isArray(existingPages) && existingPages.length > 0) {
    const existingH2Sets = existingPages.flatMap((p) =>
      extractHeadings(p).h2.map((h) => ({ raw: h, norm: normalizeText(h), words: wordSet(h) })),
    );

    const dupHeadings = [];
    for (const h of newH2) {
      const hNorm = normalizeText(h);
      const hWords = wordSet(h);
      const conflict = existingH2Sets.find(
        (ex) => ex.norm === hNorm || jaccard(hWords, ex.words) >= 0.72,
      );
      if (conflict) {
        dupHeadings.push(`"${h}" ≈ "${conflict.raw}"`);
      }
    }
    if (dupHeadings.length > 0) {
      errors.push(`Seções ## duplicadas de páginas anteriores: ${dupHeadings.join("; ")}.`);
    }

    const existingParaSets = existingPages.flatMap((p) =>
      extractParagraphs(p).map((para) => wordSet(para)),
    );
    const newParas = extractParagraphs(text);
    let duplicateParaCount = 0;
    for (const para of newParas) {
      const pWords = wordSet(para);
      if (pWords.size < 12) continue;
      const isDup = existingParaSets.some((exWords) => jaccard(pWords, exWords) >= 0.58);
      if (isDup) duplicateParaCount++;
    }
    if (duplicateParaCount >= 2) {
      errors.push(
        `Detectados ${duplicateParaCount} parágrafos muito parecidos com páginas anteriores (duplicação bloqueada).`,
      );
    }
  }

  return { ok: errors.length === 0, errors, charCount: text.length, h2Count };
}
