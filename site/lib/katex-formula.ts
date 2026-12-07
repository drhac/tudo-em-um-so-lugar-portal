import katex from "katex";

const SUBSCRIPT_CHAR_MAP: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "ₐ": "a",
  "ₑ": "e",
  "ₕ": "h",
  "ᵢ": "i",
  "ⱼ": "j",
  "ₖ": "k",
  "ₗ": "l",
  "ₘ": "m",
  "ₙ": "n",
  "ₒ": "o",
  "ₚ": "p",
  "ᵣ": "r",
  "ₛ": "s",
  "ₜ": "t",
  "ᵤ": "u",
  "ᵥ": "v",
  "ₓ": "x",
  "₊": "+",
  "₋": "-",
  "₌": "=",
};

const SUPERSCRIPT_CHAR_MAP: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "ⁿ": "n",
  "ⁱ": "i",
  "ᵏ": "k",
  "ᴷ": "K",
  "⁺": "+",
  "⁻": "-",
  "⁼": "=",
  "⁽": "(",
  "⁾": ")",
};

const GREEK_MAP: Array<[RegExp, string]> = [
  [/π/g, "\\pi "],
  [/Δ/g, "\\Delta "],
  [/δ/g, "\\delta "],
  [/λ/g, "\\lambda "],
  [/ω/g, "\\omega "],
  [/Ω/g, "\\Omega "],
  [/θ/g, "\\theta "],
  [/Θ/g, "\\Theta "],
  [/α/g, "\\alpha "],
  [/β/g, "\\beta "],
  [/γ/g, "\\gamma "],
  [/μ/g, "\\mu "],
  [/ρ/g, "\\rho "],
  [/τ/g, "\\tau "],
  [/σ/g, "\\sigma "],
  [/φ/g, "\\varphi "],
  [/Φ/g, "\\Phi "],
  [/ν/g, "\\nu "],
  [/ε/g, "\\varepsilon "],
  [/η/g, "\\eta "],
  [/κ/g, "\\kappa "],
  [/χ/g, "\\chi "],
  [/ψ/g, "\\psi "],
  [/Ψ/g, "\\Psi "],
  [/Σ/g, "\\sum "],
  [/∏/g, "\\prod "],
  [/ℓ/g, "\\ell "],
  [/∈/g, "\\in "],
];

function mapChars(str: string, table: Record<string, string>): string {
  let out = "";
  for (const ch of str) {
    out += table[ch] ?? ch;
  }
  return out;
}

function isBalanced(expr: string): boolean {
  let curly = 0;
  let paren = 0;
  let bracket = 0;
  for (const ch of expr) {
    if (ch === "{") curly++;
    else if (ch === "}") curly--;
    else if (ch === "(") paren++;
    else if (ch === ")") paren--;
    else if (ch === "[") bracket++;
    else if (ch === "]") bracket--;
    if (curly < 0 || paren < 0 || bracket < 0) return false;
  }
  return curly === 0 && paren === 0 && bracket === 0;
}

/**
 * Converte uma fração simples de nível superior (fora de parênteses/chaves)
 * em \frac{num}{den}, preservando sinais de "=" à esquerda.
 */
function convertTopLevelFraction(latex: string): string {
  if (latex.includes("\\frac")) return latex;

  let depthCurly = 0;
  let depthParen = 0;
  let depthBracket = 0;
  const topLevelSlashes: number[] = [];

  for (let i = 0; i < latex.length; i++) {
    const ch = latex[i];
    if (ch === "{") depthCurly++;
    else if (ch === "}") depthCurly--;
    else if (ch === "(") depthParen++;
    else if (ch === ")") depthParen--;
    else if (ch === "[") depthBracket++;
    else if (ch === "]") depthBracket--;
    else if (ch === "/" && depthCurly === 0 && depthParen === 0 && depthBracket === 0) {
      topLevelSlashes.push(i);
    }
  }

  if (topLevelSlashes.length !== 1) return latex;

  const slashIdx = topLevelSlashes[0];
  const leftPart = latex.slice(0, slashIdx);
  const rightPart = latex.slice(slashIdx + 1).trim();
  if (!rightPart) return latex;

  // Divide o lado esquerdo no último "=" ou "\quad" fora de parênteses/chaves
  let splitPos = -1;
  depthCurly = 0;
  depthParen = 0;
  depthBracket = 0;
  for (let i = 0; i < leftPart.length; i++) {
    const ch = leftPart[i];
    if (ch === "{") depthCurly++;
    else if (ch === "}") depthCurly--;
    else if (ch === "(") depthParen++;
    else if (ch === ")") depthParen--;
    else if (ch === "[") depthBracket++;
    else if (ch === "]") depthBracket--;
    else if ((ch === "=" || ch === ",") && depthCurly === 0 && depthParen === 0 && depthBracket === 0) {
      splitPos = i;
    }
  }

  const prefix = splitPos !== -1 ? leftPart.slice(0, splitPos + 1) : "";
  const num = (splitPos !== -1 ? leftPart.slice(splitPos + 1) : leftPart).trim();
  if (!num || !isBalanced(num) || !isBalanced(rightPart)) return latex;

  // Se houver texto/vírgula depois do denominador no nível superior, não embrulhar incorretamente
  if (/[,;]\s/.test(rightPart)) return latex;

  const cleanNum = num.startsWith("(") && num.endsWith(")") && isBalanced(num.slice(1, -1))
    ? num.slice(1, -1)
    : num;
  const cleanDen = rightPart.startsWith("(") && rightPart.endsWith(")") && isBalanced(rightPart.slice(1, -1))
    ? rightPart.slice(1, -1)
    : rightPart;

  return `${prefix} \\frac{${cleanNum}}{${cleanDen}}`.trim();
}

function normalizeLatexInput(expr: string): string {
  let s = expr
    .replace(/\*\*/g, "")
    .replace(/\.$/, "")
    .trim();

  // Caso já contenha delimitadores $...$ ou $$...$$ de LaTeX autoral
  if (s.includes("$")) {
    const stripped = s
      .replace(/\$\$/g, "")
      .replace(/\$\s*,\s*\$/g, ", \\quad ")
      .replace(/\$\s*;\s*\$/g, "; \\quad ")
      .replace(/\$/g, "")
      .trim();
    if (stripped) s = stripped;
  }

  // Se já for LaTeX estruturado (\frac, \sum, \sqrt, etc.), higieniza apenas símbolos Unicode soltos
  const alreadyLatex = /\\(?:frac|sqrt|sum|int|prod|vec|hat|overline|left|right|text|mathrm|cdot|times|pm|le|ge|ne|approx|infty|alpha|beta|gamma|delta|Delta|lambda|pi|theta|omega|Omega|varphi|phi|sigma|mu|rho|tau)/.test(
    s,
  );

  // Sinais básicos
  s = s.replace(/−/g, "-");
  if (!alreadyLatex) {
    s = s.replace(/;\s+/g, " \\quad ");
  }

  // Acentos combinantes (ex.: λ̂, θ̂, μ̂, ŷ, ν̃) -> \hat{...} / \tilde{...}
  s = s
    .replace(/([A-Za-zλθμπρσφν])\u0302/g, (_, base: string) => `\\hat{${base}}`)
    .replace(/([A-Za-zλθμπρσφν])\u0303/g, (_, base: string) => `\\tilde{${base}}`)
    .replace(/ŷ/g, "\\hat{y}")
    .replace(/Ŷ/g, "\\hat{Y}")
    .replace(/°/g, "^{\\circ}");

  // Raiz quadrada Unicode: √(...) ou √{...} ou √x
  s = s
    .replace(/√\(([^()]+)\)/g, (_, inner: string) => {
      const convertedInner = convertTopLevelFraction(inner.trim());
      return `\\sqrt{${convertedInner}}`;
    })
    .replace(/√\{([^}]+)\}/g, "\\sqrt{$1}")
    .replace(/√([A-Za-z0-9]+)/g, "\\sqrt{$1}");

  // Agrupa subscritos Unicode consecutivos (evita BF_{1}_{2} e Eₙ_{2}!)
  s = s.replace(/[₀-₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ₊₋₌]+/g, (run) => {
    const mapped = mapChars(run, SUBSCRIPT_CHAR_MAP);
    return `_{${mapped}}`;
  });

  // Agrupa sobrescritos Unicode consecutivos (ex.: ², ³, ⁻¹, ᵏ)
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿⁱᵏᴷ⁺⁻⁼⁽⁾]+/g, (run) => {
    const mapped = mapChars(run, SUPERSCRIPT_CHAR_MAP);
    return `^{${mapped}}`;
  });

  // Subscritos com "_" em português/compostos (ex.: E_cinética, E°_pilha, E_de_ligação, v_máx, F_el, x_0)
  // Só atua quando ainda não está com chaves _{...}
  s = s.replace(
    /([A-Za-zΔλρφτψΦΣ](?:\^\{\\circ\})?)_(?!\{)([\p{L}\p{N}]+(?:_[\p{L}\p{N}]+)*)/gu,
    (_, base: string, sub: string) => {
      const hasAccentOrUnderscore = /[^\x00-\x7F_]/.test(sub) || sub.includes("_");
      const isPtWord = /^[A-Za-z]{3,}$/.test(sub);
      if (hasAccentOrUnderscore || isPtWord) {
        return `${base}_{\\text{${sub.replace(/_/g, " ")}}}`;
      }
      return `${base}_{${sub}}`;
    },
  );

  // Sobrescritos explícitos com ^(expr) ou ^token
  s = s
    .replace(/\^\(([^()]+)\)/g, "^{($1)}")
    .replace(/\^(?!\{)(-?[0-9nA-Za-z]+)/g, "^{$1}");

  // Corrige eventual duplo sobrescrito (ex.: \sigma_{k}^{2}^{(t+1)} -> {\sigma_{k}^{2}}^{(t+1)})
  s = s.replace(/([^\s{}]+(?:\_\{[^}]+\})?\^\{[^}]+\})\^\{([^}]+)\}/g, "{$1}^{$2}");

  // Corrige eventual duplo subscrito (ex.: A_{1}_{2} -> A_{12})
  s = s.replace(/_\{([^}]+)\}_\{([^}]+)\}/g, "_{$1,$2}");

  // Operadores e setas Unicode
  s = s
    .replace(/⇌/g, " \\rightleftharpoons ")
    .replace(/→/g, " \\rightarrow ")
    .replace(/←/g, " \\leftarrow ")
    .replace(/↔/g, " \\leftrightarrow ")
    .replace(/±/g, " \\pm ")
    .replace(/×/g, " \\times ")
    .replace(/·/g, " \\cdot ")
    .replace(/÷/g, " \\div ")
    .replace(/≤/g, " \\le ")
    .replace(/≥/g, " \\ge ")
    .replace(/≠/g, " \\ne ")
    .replace(/≈/g, " \\approx ")
    .replace(/∞/g, "\\infty ");

  // Letras gregas
  for (const [pattern, replacement] of GREEK_MAP) {
    s = s.replace(pattern, replacement);
  }

  // Converte fração simples de nível superior com segurança
  if (!alreadyLatex) {
    s = convertTopLevelFraction(s);
  }

  return s.replace(/\s{2,}/g, " ").trim();
}

/**
 * Separa uma linha "Fórmula: expressão. — Explicação curta" em expressão + legenda opcional.
 */
export function splitFormulaAndNote(raw: string): { expr: string; note: string | null } {
  const match = raw.match(/^([\s\S]+?)\s+—\s+([\s\S]+)$/);
  if (!match) return { expr: raw.trim(), note: null };
  return {
    expr: match[1].trim().replace(/\.$/, ""),
    note: match[2].trim(),
  };
}

/**
 * Renderiza expressões de linhas "Fórmula: ..." via KaTeX com throwOnError: true.
 * Garante matematicamente ZERO renderizações vermelhas de erro: qualquer expressão
 * incompatível retorna null e cai no renderizador tipográfico limpo da aula.
 */
export function renderFormulaKatex(rawExpr: string): string | null {
  const expr = rawExpr.trim();
  if (!expr || expr.length > 220) return null;

  // Evita converter frases longas em prosa portuguesa sem notação matemática clara
  const strippedLatex = expr.replace(/\\[a-zA-Z]+/g, " ");
  const ptProseWords = strippedLatex.match(/\b[a-záéíóúâêôãõç]{5,}\b/gi) || [];
  if (ptProseWords.length >= 4 && !expr.includes("$") && !expr.includes("\\")) {
    // Permite fórmulas com rótulos descritivos curtos em subscrito tipo E_cinética = hν - E_de_ligação - φ
    const withoutSubscripts = strippedLatex.replace(/_[\p{L}\p{N}_]+/gu, "");
    const proseOutsideSubs = withoutSubscripts.match(/\b[a-záéíóúâêôãõç]{5,}\b/gi) || [];
    if (proseOutsideSubs.length >= 4) return null;
  }

  if (!/[=→⇌^_√πΔλθφν±×·÷≤≥≠≈∞$\\/]/.test(expr)) return null;

  const latex = normalizeLatexInput(expr);
  if (!latex || !isBalanced(latex)) return null;

  try {
    const html = katex.renderToString(latex, {
      displayMode: true,
      throwOnError: true,
      strict: false,
      trust: false,
    });
    // Blindagem extra: nunca permitir span de erro KaTeX
    if (html.includes("katex-error")) return null;
    return html;
  } catch {
    return null;
  }
}

/**
 * Renderiza blocos de LaTeX display (`$$...$$`) diretamente via KaTeX com throwOnError: true.
 */
export function renderRawLatexDisplay(rawLatex: string): string | null {
  const latex = rawLatex
    .trim()
    .replace(/^\$\$/, "")
    .replace(/\$\$$/, "")
    .replace(/\r?\n/g, " ")
    .replace(/−/g, "-")
    .trim();
  if (!latex || latex.length > 1200 || !isBalanced(latex)) return null;

  try {
    const html = katex.renderToString(latex, {
      displayMode: true,
      throwOnError: true,
      strict: false,
      trust: false,
    });
    if (html.includes("katex-error")) return null;
    return html;
  } catch {
    return null;
  }
}

/**
 * Renderiza expressões LaTeX inline (`$...$`) com proteção rígida contra valores monetários (`R$ 50`).
 */
export function renderRawLatexInline(rawLatex: string): string | null {
  const latex = rawLatex
    .trim()
    .replace(/^\$/, "")
    .replace(/\$$/, "")
    .replace(/−/g, "-")
    .trim();
  if (!latex || latex.length > 480 || !isBalanced(latex)) return null;

  // Bloqueia valores monetários (ex.: 50,00 reais, 1.200,00, 100 mil)
  if (/^\d[\d.,]*\s*(?:reais|real|mil|milh(?:ão|ões)|bilh(?:ão|ões)|%)/i.test(latex)) {
    return null;
  }

  // Exige sinal matemático, comando LaTeX, letra grega ou identificador matemático curto (ex.: z, t, xy)
  const looksMath =
    /\\[a-zA-Z]+/.test(latex) ||
    /[_^=+\-*/<>()|,;·×±≤≥≠≈∞]/.test(latex) ||
    /[α-ωΑ-ΩΔπθλφμρστωΩ]/.test(latex) ||
    /^[A-Za-z][A-Za-z0-9]{0,2}$/.test(latex);
  if (!looksMath) return null;

  try {
    const html = katex.renderToString(latex, {
      displayMode: false,
      throwOnError: true,
      strict: false,
      trust: false,
    });
    if (html.includes("katex-error")) return null;
    return html;
  } catch {
    return null;
  }
}
