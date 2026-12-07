#!/usr/bin/env node
/**
 * Gera `site/public/search-index.json` em formato ultra-compacto (~650-850 KB raw / ~180 KB brotli)
 * para busca full-text instantânea no CommandPalette (Ctrl+K), com 0 KB no First Load JS.
 *
 * Estrutura compacta:
 * {
 *   l: [ [areaId, subjectName, topicName, basePath], ... ],
 *   i: [ [lessonIdx, pageIdx, sectionOrdinal, sectionTitle, snippet, uniqueKeywords], ... ]
 * }
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, "..");
const TOPICS_ROOT = path.join(SITE_ROOT, "lib", "topics");
const OUT_FILE = path.join(SITE_ROOT, "public", "search-index.json");

const SUBJECT_DIRS = [
  { dir: "biology-content", subjectSlug: "biologia", subjectName: "Biologia", areaId: "naturezas" },
  { dir: "chemistry-content", subjectSlug: "quimica", subjectName: "Química", areaId: "naturezas" },
  { dir: "physics-content", subjectSlug: "fisica", subjectName: "Física", areaId: "naturezas" },
  { dir: "math-content", subjectSlug: "matematica", subjectName: "Matemática", areaId: "exatas" },
  { dir: "geometry-content", subjectSlug: "geometria", subjectName: "Geometria", areaId: "exatas" },
  { dir: "statistics-content", subjectSlug: "estatistica", subjectName: "Estatística", areaId: "exatas" },
  { dir: "geography-content", subjectSlug: "geografia", subjectName: "Geografia", areaId: "humanas" },
  { dir: "history-content", subjectSlug: "historia", subjectName: "História", areaId: "humanas" },
  { dir: "philosophy-content", subjectSlug: "filosofia", subjectName: "Filosofia", areaId: "humanas" },
  { dir: "sociology-content", subjectSlug: "sociologia", subjectName: "Sociologia", areaId: "humanas" },
  { dir: "portuguese-content", subjectSlug: "portugues", subjectName: "Português", areaId: "outros" },
  { dir: "literature-content", subjectSlug: "literatura", subjectName: "Literatura", areaId: "outros" },
  { dir: "redacao-content", subjectSlug: "redacao", subjectName: "Redação", areaId: "outros" },
  { dir: "art-content", subjectSlug: "artes", subjectName: "Artes", areaId: "outros" },
  { dir: "physical-education-content", subjectSlug: "educacao-fisica", subjectName: "Educação Física", areaId: "outros" },
  { dir: "english-content", subjectSlug: "ingles", subjectName: "Inglês", areaId: "outros" },
  { dir: "spanish-content", subjectSlug: "espanhol", subjectName: "Espanhol", areaId: "outros" },
  { dir: "life-project-content", subjectSlug: "projeto-de-vida", subjectName: "Projeto de Vida", areaId: "outros" },
];

const STOPWORDS = new Set([
  "para", "como", "mais", "menos", "sobre", "entre", "pelo", "pela", "pelos", "pelas",
  "numa", "neste", "nesta", "deste", "desta", "esse", "essa", "isso", "isto", "aquilo",
  "qual", "quais", "onde", "quando", "porque", "porques", "pois", "tambem", "ainda",
  "muito", "muita", "muitos", "muitas", "pouco", "pouca", "todos", "todas", "todo", "toda",
  "cada", "outro", "outra", "outros", "outras", "mesmo", "mesma", "assim", "entao", "agora",
  "depois", "antes", "durante", "atraves", "partir", "forma", "formas", "modo", "modos",
  "pode", "podem", "podia", "podera", "deve", "devem", "sendo", "foram", "eram", "esta",
  "estao", "este", "estes", "estas", "aquele", "aquela", "aqueles", "aquelas", "seus", "suas",
  "nosso", "nossa", "dele", "dela", "deles", "delas", "quem", "cujo", "cuja", "sempre",
  "apenas", "somente", "porem", "contudo", "todavia", "portanto", "logo", "enquanto", "desde",
  "ate", "sem", "com", "por", "dos", "das", "nos", "nas", "aos", "uma", "uns", "umas", "que",
  "nao", "sim", "sao", "foi", "era", "tem", "ter", "seu", "sua", "mas", "nem", "seja", "sejam",
  "exemplo", "exemplos", "questao", "questoes", "resposta", "resolucao", "tabela", "pagina",
]);

const EXTRA_VISUAL_KEYWORDS = {
  "geografia/geomorfologia-e-relevo": "fiorde falesia canion carstico dolina placas tectonicas",
  "geografia/climatologia": "troposfera estratosfera mesosfera termosfera exosfera ozonio",
  "biologia/virus-bacterias-e-arqueas": "bacteria capsula parede peptideoglicano plasmideo nucleoide flagelo virus bacteriofago capsideo litico lisogenico",
  "biologia/zoologia-animais": "poriferos esponja cnidarios polipo medusa platelmintos planaria nematodeos lombriga anelideos minhoca moluscos caracol lula artropodes equinodermos cordados anfioxo vertebrados cladograma",
  "historia/acucar-e-escravidao": "senzala casa grande engenho colonial rugendas debret moenda",
  "educacao-fisica/fisiologia-do-exercicio": "sarcomero actina miosina atp glicolitico aerobio cardiaca",
  "educacao-fisica/corpo-e-movimento": "musculos biceps quadriceps peitoral dorsal planos contracao concentrica excentrica isometrica",
  "fisica/gases-e-termodinamica": "carnot maquina termica refrigerador entropia diagrama",
};

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function extractUniqueKeywords(rawText, maxTokens = 48) {
  const norm = normalize(rawText);
  const tokens = norm.split(/[^a-z0-9]+/);
  const seen = new Set();
  const out = [];
  for (const tok of tokens) {
    if (tok.length < 3 || STOPWORDS.has(tok) || /^\d+$/.test(tok)) continue;
    if (seen.has(tok)) continue;
    seen.add(tok);
    out.push(tok);
    if (out.length >= maxTokens) break;
  }
  return out.join(" ");
}

function stripCredits(source) {
  return source
    .replace(
      /^## (?:Créditos|Créditos e fontes|Fontes e créditos|Referências bibliográficas)\s*\n([\s\S]*?)(?=\n## |$)/gim,
      "",
    )
    .trim();
}

function compactLessonPages(rawPages) {
  const cleaned = rawPages.map((p) => p.trim()).filter(Boolean);
  if (cleaned.length <= 1) return cleaned;
  const result = [];
  for (const page of cleaned) {
    if (result.length > 0 && page.length < 700 && result[result.length - 1].length < 4800) {
      result[result.length - 1] = `${result[result.length - 1]}\n\n${page}`;
    } else {
      result.push(page);
    }
  }
  return result;
}

function plainText(markdown) {
  return markdown
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^\s*[-|>]+\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseLessonFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const code = raw
    .replace(/^\s*import\s+[\s\S]*?;\s*$/gm, "")
    .replace(/\bexport\s+default\b/, "module.exports =")
    .replace(/\bas\s+const\b/g, "");
  const sandbox = { module: { exports: null } };
  vm.runInNewContext(code, sandbox, { timeout: 2000 });
  const exp = sandbox.module.exports;
  if (!exp || !Array.isArray(exp.pages)) return null;
  return exp.pages;
}

function loadTopicNameMap() {
  const map = new Map();
  const extractPairs = (filePath) => {
    if (!fs.existsSync(filePath)) return;
    const raw = fs.readFileSync(filePath, "utf8");
    const re = /slug:\s*["']([^"']+)["'][\s\S]{0,220}?name:\s*["']([^"']+)["']/g;
    let m;
    while ((m = re.exec(raw))) map.set(m[1], m[2]);
    const reRev = /name:\s*["']([^"']+)["'][\s\S]{0,220}?slug:\s*["']([^"']+)["']/g;
    while ((m = reRev.exec(raw))) {
      if (!map.has(m[2])) map.set(m[2], m[1]);
    }
  };
  extractPairs(path.join(SITE_ROOT, "lib", "topics.ts"));
  extractPairs(path.join(SITE_ROOT, "lib", "historia.ts"));
  return map;
}

function main() {
  const nameMap = loadTopicNameMap();
  const lessons = []; // [areaId, subjectName, topicName, basePath]
  const sections = []; // [lessonIdx, pageIdx, ordinal, sectionTitle, snippet, keywords]

  for (const cfg of SUBJECT_DIRS) {
    const dirPath = path.join(TOPICS_ROOT, cfg.dir);
    if (!fs.existsSync(dirPath)) continue;
    const files = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith(".ts") && f !== "index.ts")
      .sort();

    for (const file of files) {
      const slug = file.replace(/\.ts$/, "");
      let rawPages;
      try {
        rawPages = parseLessonFile(path.join(dirPath, file));
      } catch {
        continue;
      }
      if (!rawPages || rawPages.length === 0) continue;

      const firstH1 = rawPages[0].match(/^#\s+(.+)$/m)?.[1]?.trim();
      const topicName = nameMap.get(slug) || firstH1 || slug.replace(/-/g, " ");
      const basePath = `/${cfg.areaId}/${cfg.subjectSlug}/${slug}/`;
      const lessonIdx = lessons.length;
      lessons.push([cfg.areaId, cfg.subjectName, topicName, basePath]);

      const pages = compactLessonPages(rawPages.map(stripCredits));
      const extraKw = EXTRA_VISUAL_KEYWORDS[`${cfg.subjectSlug}/${slug}`] || "";

      pages.forEach((page, pageIndex) => {
        const lines = page.split("\n");
        const pageSections = [];
        let current = { title: topicName, body: [], ordinal: 0 };
        let headingOrdinal = 0;

        for (const line of lines) {
          const hm = line.match(/^#{2,3}\s+(.+)$/);
          if (hm) {
            pageSections.push(current);
            current = {
              title: hm[1].replace(/^[0-9]+[.]\s*/, "").replace(/[＊*]/g, "").trim(),
              body: [],
              ordinal: ++headingOrdinal,
            };
          } else if (!/^#\s+/.test(line)) {
            current.body.push(line);
          }
        }
        pageSections.push(current);

        for (const sec of pageSections) {
          const normTitle = normalize(sec.title);
          if (
            /^(creditos|fontes|referencias|obras relacionadas|verifique se entendeu|exercicios|questoes de vestibular)/.test(
              normTitle,
            )
          ) {
            continue;
          }

          const rawBody = sec.body.join(" ");
          const bodyPlain = plainText(rawBody);
          if (bodyPlain.length < 24 && sec.ordinal === 0) continue;

          // Prioriza termos em negrito (**termo**) + palavras únicas do corpo para nunca perder um conceito-chave
          const boldTerms = [...rawBody.matchAll(/\*\*([^*]{2,60})\*\*/g)].map((m) => m[1]).join(" ");
          const kwBoost = pageIndex === 0 && sec.ordinal <= 1 && extraKw ? ` ${extraKw}` : "";
          const keywords = extractUniqueKeywords(`${boldTerms} ${kwBoost} ${bodyPlain}`, 24);
          const snippet = bodyPlain.slice(0, 82);

          sections.push([lessonIdx, pageIndex, sec.ordinal, sec.title.slice(0, 80), snippet, keywords]);
        }
      });
    }
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const payload = { l: lessons, i: sections };
  const serialized = JSON.stringify(payload);
  fs.writeFileSync(OUT_FILE, serialized, "utf8");

  const sizeKb = (Buffer.byteLength(serialized, "utf8") / 1024).toFixed(1);
  console.log(
    `[search-index] Gerado ${sections.length} seções de ${lessons.length} aulas em public/search-index.json (${sizeKb} KB).`,
  );

  for (const probe of ["fiorde", "exosfera", "senzala", "bacteriofago", "lisossomo", "carnot", "sarcomero"]) {
    const hits = sections.filter((row) => row[5].includes(probe) || normalize(row[3]).includes(probe));
    const sample = hits[0] ? `${lessons[hits[0][0]][2]} (${hits[0][3]})` : "NENHUM";
    console.log(`  probe "${probe}": ${hits.length} hit(s) -> ${sample}`);
  }
}

main();
