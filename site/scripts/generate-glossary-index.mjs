#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_DIR = path.resolve(__dirname, "..");
const TOPICS_DIR = path.join(SITE_DIR, "lib", "topics");
const OUT_FILE = path.join(SITE_DIR, "lib", "glossary-index.json");

const DIR_META = {
  "philosophy-content": { areaId: "humanas", subjectSlug: "filosofia", subject: "Filosofia" },
  "geography-content": { areaId: "humanas", subjectSlug: "geografia", subject: "Geografia" },
  "history-content": { areaId: "humanas", subjectSlug: "historia", subject: "História" },
  "sociology-content": { areaId: "humanas", subjectSlug: "sociologia", subject: "Sociologia" },
  "math-content": { areaId: "exatas", subjectSlug: "matematica", subject: "Matemática" },
  "geometry-content": { areaId: "exatas", subjectSlug: "geometria", subject: "Geometria" },
  "statistics-content": { areaId: "exatas", subjectSlug: "estatistica", subject: "Estatística" },
  "biology-content": { areaId: "naturezas", subjectSlug: "biologia", subject: "Biologia" },
  "physics-content": { areaId: "naturezas", subjectSlug: "fisica", subject: "Física" },
  "chemistry-content": { areaId: "naturezas", subjectSlug: "quimica", subject: "Química" },
  "portuguese-content": { areaId: "outros", subjectSlug: "portugues", subject: "Português" },
  "literature-content": { areaId: "outros", subjectSlug: "literatura", subject: "Literatura" },
  "redacao-content": { areaId: "outros", subjectSlug: "redacao", subject: "Redação" },
  "art-content": { areaId: "outros", subjectSlug: "artes", subject: "Artes" },
  "physical-education-content": { areaId: "outros", subjectSlug: "educacao-fisica", subject: "Educação Física" },
};

const STOP_TERMS = new Set([
  "introducao",
  "resumo",
  "exemplo",
  "exemplos",
  "brasil",
  "conceito",
  "conceitos",
  "historia",
  "texto",
  "forma",
  "formas",
  "tipos",
  "principais",
  "sistema",
  "sistemas",
  "processo",
  "processos",
  "funcao",
  "funcoes",
  "estrutura",
  "modelo",
  "modelos",
  "metodo",
  "teoria",
  "pratica",
  "contexto",
  "conclusao",
  "atencao",
  "cuidado",
  "dica",
  "nota",
  "fonte",
  "fontes",
  "observacao",
  "importante",
  "caracteristicas",
  "causas",
  "consequencias",
  "definicao",
  "formula",
  "estado",
  "sociedade",
  "cultura",
  "energia",
  "materia",
  "tempo",
  "espaco",
  "forca",
  "movimento",
  "trabalho",
  "poder",
  "linguagem",
  "arte",
  "vida",
  "mundo",
  "natureza",
  "homem",
  "mulher",
  "pessoa",
  "pessoas",
  "grupo",
  "grupos",
  "regiao",
  "pais",
  "paises",
  "guerra",
  "crise",
  "lei",
  "leis",
  "regra",
  "regras",
  "base",
  "ordem",
  "valor",
  "valores",
  "efeito",
  "causa",
  "meio",
  "parte",
  "partes",
  "ponto",
  "pontos",
  "linha",
  "plano",
  "corpo",
  "corpos",
  "massa",
  "agua",
  "solo",
  "clima",
  "relevo",
  "mapa",
  "celula",
  "celulas",
  "sangue",
  "planta",
  "animal",
  "atomo",
  "molecula",
  "reacao",
  "solucao",
  "acido",
  "sal",
  "gas",
  "calor",
  "luz",
  "onda",
  "som",
  "campo",
  "carga",
  "corrente",
  "potencia",
  "numero",
  "numeros",
  "conjunto",
  "media",
  "moda",
  "mediana",
  "angulo",
  "area",
  "volume",
  "tese",
  "tema",
  "titulo",
  "frase",
  "palavra",
  "verbo",
  "sujeito",
  "objeto",
  "periodo",
  "oracao",
  "poesia",
  "prosa",
  "romance",
  "conto",
  "narrador",
  "personagem",
  "simples",
  "alternativa",
  "codigo",
  "fuvest",
  "unicamp",
  "enem",
  "radical",
  "progressao",
  "composto",
  "direto",
  "indireto",
  "normal",
  "comum",
  "geral",
  "local",
  "social",
  "natural",
  "fisico",
  "quimico",
  "organico",
  "publico",
  "privado",
  "interno",
  "externo",
  "relativo",
  "absoluto",
  "positivo",
  "negativo",
  "ativo",
  "passivo",
  "primario",
  "secundario",
  "formal",
  "informal",
  "manual",
  "visual",
  "verbal",
  "mental",
]);

function normalize(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function stripMd(raw) {
  return String(raw || "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text, max) {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const dot = slice.lastIndexOf(". ");
  if (dot > max * 0.58) return slice.slice(0, dot + 1).trim();
  const sp = slice.lastIndexOf(" ");
  return `${(sp > max * 0.6 ? slice.slice(0, sp) : slice).trim()}…`;
}

function parseLessonPages(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const transformed = raw
    .replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "")
    .replace(/export\s+default\s+/, "module.exports = ")
    .replace(/\s+as\s+const\b/g, "");
  const sandbox = { module: { exports: {} }, exports: {} };
  try {
    vm.runInNewContext(transformed, sandbox, { timeout: 400 });
    const mod = sandbox.module.exports;
    if (mod && Array.isArray(mod.pages)) return mod.pages.map(String);
    if (Array.isArray(mod)) return mod.map(String);
  } catch {
    // fallback regex extraction
  }
  return [];
}

function isGoodTerm(term) {
  const clean = term.replace(/\s*\([^)]*\)/g, "").replace(/[:?!.;,()]+$/g, "").trim();
  if (clean.length < 6 || clean.length > 30) return false;
  if (/[0-9=<>+\/*|?[\]{}()—–]/.test(clean)) return false;
  const words = clean.split(/\s+/);
  if (words.length > 3) return false;
  const norm = normalize(clean);
  if (STOP_TERMS.has(norm)) return false;
  if (/^(o |a |os |as |um |uma |de |da |do |em |na |no |como |por |para |qual |quando |onde )/i.test(norm)) {
    return false;
  }
  return true;
}

// Conceitos canônicos interdisciplinares de altíssimo impacto (efeito Wikipédia real!)
const CORE_ANCHORS = [
  { term: "Fotossíntese", summary: "Conversão de energia luminosa em energia química (glicose) por plantas, algas e cianobactérias nos cloroplastos.", href: "/naturezas/biologia/bioquimica-celular/", subject: "Biologia", areaId: "naturezas" },
  { term: "Respiração celular", summary: "Degradação oxidativa da glicose (glicólise, Ciclo de Krebs e cadeia respiratória) para produção de ATP.", href: "/naturezas/biologia/bioquimica-celular/", subject: "Biologia", areaId: "naturezas" },
  { term: "Mitocôndria", summary: "Organela de dupla membrana com DNA próprio responsável pela respiração celular aeróbica e síntese de ATP.", href: "/naturezas/biologia/celulas-e-organelas/", subject: "Biologia", areaId: "naturezas" },
  { term: "Ribossomo", summary: "Complexo de rRNA e proteínas responsável pela tradução do mRNA e síntese de proteínas em todas as células.", href: "/naturezas/biologia/celulas-e-organelas/", subject: "Biologia", areaId: "naturezas" },
  { term: "Osmose", summary: "Passagem espontânea de água por membrana semipermeável do meio hipotônico para o hipertônico, sem gasto de ATP.", href: "/naturezas/biologia/membrana-plasmatica-e-transportes/", subject: "Biologia", areaId: "naturezas" },
  { term: "Mitose", summary: "Divisão celular equacional que gera duas células-filhas geneticamente idênticas à célula-mãe (crescimento e regeneração).", href: "/naturezas/biologia/divisao-celular/", subject: "Biologia", areaId: "naturezas" },
  { term: "Meiose", summary: "Divisão celular reducional com crossing-over que gera quatro gametas haploides, promovendo variabilidade genética.", href: "/naturezas/biologia/divisao-celular/", subject: "Biologia", areaId: "naturezas" },
  { term: "Seleção natural", summary: "Mecanismo evolutivo de Darwin em que indivíduos com características vantajosas deixam mais descendentes férteis.", href: "/naturezas/biologia/evolucao-e-selecao-natural/", subject: "Biologia", areaId: "naturezas" },
  { term: "Transcrição", summary: "Síntese de uma molécula de RNA a partir de uma fita molde de DNA catalisada pela RNA polimerase.", href: "/naturezas/biologia/genetica-molecular-e-biotecnologia/", subject: "Biologia", areaId: "naturezas" },
  { term: "Isomeria", summary: "Fenômeno em que compostos distintos possuem a mesma fórmula molecular, mas estruturas ou arranjos espaciais diferentes.", href: "/naturezas/quimica/isomeria/", subject: "Química", areaId: "naturezas" },
  { term: "Eletronegatividade", summary: "Tendência de um átomo atrair elétrons compartilhados em uma ligação química; máxima no Flúor (F).", href: "/naturezas/quimica/tabela-periodica/", subject: "Química", areaId: "naturezas" },
  { term: "Ligação covalente", summary: "União química formada pelo compartilhamento de pares de elétrons entre átomos, geralmente ametais.", href: "/naturezas/quimica/ligacoes-quimicas/", subject: "Química", areaId: "naturezas" },
  { term: "Equilíbrio químico", summary: "Estado dinâmico em reações reversíveis no qual as velocidades direta e inversa se igualam e as concentrações permanecem constantes.", href: "/naturezas/quimica/equilibrio-quimico/", subject: "Química", areaId: "naturezas" },
  { term: "Termodinâmica", summary: "Ramo da Física que estuda as trocas de calor, trabalho, energia interna e entropia em sistemas macroscópicos.", href: "/naturezas/fisica/gases-e-termodinamica/", subject: "Física", areaId: "naturezas" },
  { term: "Entropia", summary: "Grandeza termodinâmica associada à irreversibilidade e ao número de microestados acessíveis de um sistema isolado.", href: "/naturezas/fisica/gases-e-termodinamica/", subject: "Física", areaId: "naturezas" },
  { term: "Efeito fotoelétrico", summary: "Emissão de elétrons por um metal ao receber luz de frequência acima da frequência de corte, comprovando fótons (Einstein).", href: "/naturezas/fisica/fisica-moderna-e-radioatividade/", subject: "Física", areaId: "naturezas" },
  { term: "Efeito estufa", summary: "Retenção parcial de radiação infravermelha por gases atmosféricos (CO₂, CH₄, H₂O); intensificado pela ação antrópica.", href: "/humanas/geografia/questoes-ambientais/", subject: "Geografia", areaId: "humanas" },
  { term: "Globalização", summary: "Integração econômica, tecnológica, informacional e cultural em escala planetária marcada por fluxos rápidos de capital e dados.", href: "/humanas/geografia/globalizacao-e-comercio/", subject: "Geografia", areaId: "humanas" },
  { term: "Urbanização", summary: "Crescimento proporcional da população urbana em relação à rural, associado à industrialização e ao êxodo rural.", href: "/humanas/geografia/urbanizacao/", subject: "Geografia", areaId: "humanas" },
  { term: "Placas tectônicas", summary: "Grandes blocos rígidos da litosfera que se deslocam sobre a astenosfera, originando terremotos, vulcões e cordilheiras.", href: "/humanas/geografia/geomorfologia-e-relevo/", subject: "Geografia", areaId: "humanas" },
  { term: "Revolução Industrial", summary: "Transição do trabalho artesanal para a produção fabril mecanizada iniciada na Inglaterra no século XVIII.", href: "/humanas/historia/revolucao-industrial/", subject: "História", areaId: "humanas" },
  { term: "Iluminismo", summary: "Movimento intelectual do século XVIII que defendeu a razão, as liberdades individuais e a crítica ao absolutismo.", href: "/humanas/historia/iluminismo/", subject: "História", areaId: "humanas" },
  { term: "Feudalismo", summary: "Organização socioeconômica medieval baseada na posse da terra (feudo), servidão e laços de suserania e vassalagem.", href: "/humanas/historia/feudalismo/", subject: "História", areaId: "humanas" },
  { term: "Guerra Fria", summary: "Disputa geopolítica, ideológica e tecnológica entre EUA (capitalismo) e URSS (socialismo) entre 1947 e 1991.", href: "/humanas/historia/guerra-fria/", subject: "História", areaId: "humanas" },
  { term: "Era Vargas", summary: "Período de 1930 a 1945 liderado por Getúlio Vargas, marcado por centralização política, industrialização e leis trabalhistas (CLT).", href: "/humanas/historia/era-vargas/", subject: "História", areaId: "humanas" },
  { term: "Imperialismo", summary: "Expansão neocolonial das potências industriais no século XIX sobre África e Ásia em busca de matérias-primas e mercados.", href: "/humanas/historia/imperialismo/", subject: "História", areaId: "humanas" },
  { term: "Mais-valia", summary: "Conceito marxista que designa o valor excedente produzido pelo trabalhador e apropriado pelo proprietário dos meios de produção.", href: "/humanas/sociologia/marx/", subject: "Sociologia", areaId: "humanas" },
  { term: "Fato social", summary: "Objeto da sociologia segundo Durkheim: maneiras de agir e pensar exteriores ao indivíduo, coercitivas e gerais.", href: "/humanas/sociologia/durkheim/", subject: "Sociologia", areaId: "humanas" },
  { term: "Positivismo", summary: "Corrente filosófica fundada por Auguste Comte que valoriza o conhecimento científico empírico como motor do progresso.", href: "/humanas/sociologia/comte-e-o-positivismo/", subject: "Sociologia", areaId: "humanas" },
  { term: "Modernidade líquida", summary: "Metáfora de Zygmunt Bauman para a fluidez e fragilidade dos vínculos sociais, afetivos e trabalhistas contemporâneos.", href: "/humanas/sociologia/midia-e-sociedade-em-rede/", subject: "Sociologia", areaId: "humanas" },
  { term: "Capital cultural", summary: "Conceito de Pierre Bourdieu sobre saberes, diplomas e gostos herdados que reproduzem desigualdades sociais.", href: "/humanas/sociologia/desigualdade-e-estratificacao/", subject: "Sociologia", areaId: "humanas" },
  { term: "Imperativo categórico", summary: "Princípio ético de Kant: agir segundo uma máxima que possa ser universalizada como dever racional autônomo.", href: "/humanas/filosofia/kant-e-o-criticismo/", subject: "Filosofia", areaId: "humanas" },
  { term: "Existencialismo", summary: "Corrente filosófica (Sartre) segundo a qual a existência precede a essência, tornando o ser humano livre e responsável.", href: "/humanas/filosofia/existencialismo/", subject: "Filosofia", areaId: "humanas" },
  { term: "Racionalismo", summary: "Teoria do conhecimento (Descartes) que posiciona a razão e ideias inatas como fundamento seguro da verdade.", href: "/humanas/filosofia/racionalismo/", subject: "Filosofia", areaId: "humanas" },
  { term: "Empirismo", summary: "Corrente filosófica (Locke, Hume) que afirma derivar todo conhecimento humano da experiência sensorial.", href: "/humanas/filosofia/empirismo/", subject: "Filosofia", areaId: "humanas" },
  { term: "Banalidade do mal", summary: "Conceito de Hannah Arendt sobre como a obediência burocrática irrefletida permite a prática de atrocidades sem reflexão crítica.", href: "/humanas/filosofia/etica-e-politica-contemporanea/", subject: "Filosofia", areaId: "humanas" },
  { term: "Logaritmo", summary: "Expoente ao qual se deve elevar uma base positiva (diferente de 1) para obter um determinado número real positivo.", href: "/exatas/matematica/logaritmos/", subject: "Matemática", areaId: "exatas" },
  { term: "Desvio padrão", summary: "Medida de dispersão estatística que indica o quanto os dados se afastam, em média, da média aritmética.", href: "/exatas/estatistica/distribuicoes-e-esperanca/", subject: "Estatística", areaId: "exatas" },
  { term: "Barroco", summary: "Estilo artístico e literário do século XVII marcado pelo contraste claro-escuro, antíteses, cultismo e conceptismo.", href: "/outros/literatura/barroco-e-arcadismo/", subject: "Literatura", areaId: "outros" },
  { term: "Romantismo", summary: "Movimento do século XIX centrado no subjetivismo, na idealização, no nacionalismo e na ruptura com o classicismo.", href: "/outros/literatura/romantismo-brasileiro/", subject: "Literatura", areaId: "outros" },
  { term: "Modernismo", summary: "Movimento de ruptura estética iniciado no Brasil na Semana de Arte Moderna de 1922, valorizando verso livre e identidade nacional.", href: "/outros/literatura/modernismo-primeira-fase/", subject: "Literatura", areaId: "outros" },
  { term: "Intertextualidade", summary: "Diálogo explícito ou implícito estabelecido entre um texto e outros textos anteriores (paródia, paráfrase, alusão).", href: "/outros/portugues/interpretacao-de-texto/", subject: "Português", areaId: "outros" },
];

const byNorm = new Map();
for (const anchor of CORE_ANCHORS) {
  const norm = normalize(anchor.term);
  byNorm.set(norm, { ...anchor, norm });
}

for (const [dirName, meta] of Object.entries(DIR_META)) {
  const fullDir = path.join(TOPICS_DIR, dirName);
  if (!fs.existsSync(fullDir)) continue;
  const files = fs.readdirSync(fullDir).filter((f) => f.endsWith(".ts") && f !== "index.ts");

  for (const file of files) {
    const slug = file.replace(/\.ts$/, "");
    const href = `/${meta.areaId}/${meta.subjectSlug}/${slug}/`;
    const pages = parseLessonPages(path.join(fullDir, file));
    if (pages.length === 0) continue;

    let countForLesson = 0;
    for (const page of pages) {
      if (countForLesson >= 3) break;
      const lines = page.split(/\r?\n/);
      let skipSec = false;
      for (const rawLine of lines) {
        if (countForLesson >= 3) break;
        const line = rawLine.trim();
        if (!line) continue;
        if (/^#{2,3}\s+/.test(line)) {
          skipSec = /^(verifique|exerc|quest|cr[ée]ditos|fontes|refer[êe]ncias|obras)/i.test(
            line.replace(/^#{2,3}\s+/, ""),
          );
          continue;
        }
        if (skipSec || line.startsWith("|") || /^Fórmula\s*:/i.test(line)) continue;

        const m = line.match(/^(?:[-*•]\s+)?\*\*([^*]{6,42})\*\*\s*[:—–-]\s+(.{42,})$/);
        if (!m) continue;
        const term = stripMd(m[1]).replace(/\s*\([^)]*\)/g, "").replace(/[:?!.;,]+$/g, "").trim();
        if (!isGoodTerm(term)) continue;
        const norm = normalize(term);
        if (byNorm.has(norm)) continue;

        const summary = truncate(stripMd(m[2]), 160);
        if (summary.length < 36) continue;

        byNorm.set(norm, {
          term,
          norm,
          summary,
          href,
          subject: meta.subject,
          areaId: meta.areaId,
        });
        countForLesson += 1;
      }
    }
  }
}

// Mantém todos os 42 âncoras canônicos + até 200 termos extraídos bem distribuídos (total <= 240, < 65 KB)
const coreKeys = new Set(CORE_ANCHORS.map((a) => normalize(a.term)));
const coreList = CORE_ANCHORS.map((a) => byNorm.get(normalize(a.term)));
const extraList = Array.from(byNorm.values())
  .filter((e) => !coreKeys.has(e.norm))
  .sort((a, b) => a.norm.length - b.norm.length || a.norm.localeCompare(b.norm))
  .slice(0, 198);

const entries = [...coreList, ...extraList].sort(
  (a, b) => b.norm.length - a.norm.length || a.norm.localeCompare(b.norm),
);

fs.writeFileSync(OUT_FILE, JSON.stringify(entries), "utf8");
const sizeKb = (fs.statSync(OUT_FILE).size / 1024).toFixed(1);
console.log(`Generated ${entries.length} glossary entries -> ${OUT_FILE} (${sizeKb} KB)`);
