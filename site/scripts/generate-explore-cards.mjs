#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_DIR = path.resolve(__dirname, "..");
const FLASHCARDS_FILE = path.join(SITE_DIR, "lib", "flashcards-data.json");
const OUT_FILE = path.join(SITE_DIR, "lib", "explore-cards.json");

const ICONIC_FORMULAS = [
  {
    id: "exp-f-01",
    kind: "formula",
    areaId: "naturezas",
    subject: "Física",
    title: "Segunda Lei de Newton",
    prompt: "Qual equação relaciona força resultante, massa e aceleração de um corpo?",
    formula: "F_R = m \\cdot a",
    insight: "A aceleração tem sempre a mesma direção e sentido da força resultante (em newtons, N = kg·m/s²).",
    href: "/naturezas/fisica/leis-de-newton/",
  },
  {
    id: "exp-f-02",
    kind: "formula",
    areaId: "naturezas",
    subject: "Física",
    title: "Equação de Torricelli",
    prompt: "Como calcular a velocidade no MUV sem conhecer o tempo t?",
    formula: "v^2 = v_0^2 + 2 \\cdot a \\cdot \\Delta s",
    insight: "Atalho clássico de vestibular quando o enunciado fornece deslocamento e aceleração, mas omite o tempo.",
    href: "/naturezas/fisica/cinematica/",
  },
  {
    id: "exp-f-03",
    kind: "formula",
    areaId: "naturezas",
    subject: "Física",
    title: "Rendimento de Carnot",
    prompt: "Qual é o rendimento máximo teórico de uma máquina térmica ideal?",
    formula: "\\eta_{\\text{Carnot}} = 1 - \\frac{T_F}{T_Q}",
    insight: "Atenção absoluta: as temperaturas T_F (fonte fria) e T_Q (fonte quente) devem estar sempre em Kelvin (K)!",
    href: "/naturezas/fisica/gases-e-termodinamica/",
  },
  {
    id: "exp-f-04",
    kind: "formula",
    areaId: "naturezas",
    subject: "Física",
    title: "Equação Fundamental da Ondulatória",
    prompt: "Como se relacionam velocidade de propagação, comprimento de onda e frequência?",
    formula: "v = \\lambda \\cdot f",
    insight: "A frequência depende só da fonte; ao mudar de meio, mudam v e λ proporcionalmente.",
    href: "/naturezas/fisica/ondulatoria/",
  },
  {
    id: "exp-f-05",
    kind: "formula",
    areaId: "naturezas",
    subject: "Física",
    title: "Primeira Lei de Ohm & Potência",
    prompt: "Como relacionar tensão U, resistência R, corrente i e potência elétrica P?",
    formula: "U = R \\cdot i \\quad\\text{e}\\quad P = U \\cdot i = \\frac{U^2}{R}",
    insight: "Em chuveiros (tensão fixa U), diminuir a resistência R (modo inverno) aumenta a potência dissipada!",
    href: "/naturezas/fisica/circuitos-eletricos/",
  },
  {
    id: "exp-f-06",
    kind: "formula",
    areaId: "naturezas",
    subject: "Física",
    title: "Equação de Gauss (Óptica)",
    prompt: "Qual equação determina a posição da imagem em espelhos esféricos e lentes delgadas?",
    formula: "\\frac{1}{f} = \\frac{1}{p} + \\frac{1}{p'}",
    insight: "Sinal de f > 0 para lente convergente/espelho côncavo; se p' < 0, a imagem é virtual e direita.",
    href: "/naturezas/fisica/optica-geometrica/",
  },
  {
    id: "exp-f-07",
    kind: "formula",
    areaId: "naturezas",
    subject: "Química",
    title: "Equação de Clapeyron (Gases Ideais)",
    prompt: "Qual lei une pressão, volume, número de mols e temperatura de um gás ideal?",
    formula: "P \\cdot V = n \\cdot R \\cdot T",
    insight: "Use T sempre em Kelvin (K = °C + 273) e escolha R compatível com as unidades de P e V (0,082 atm·L/mol·K).",
    href: "/naturezas/quimica/estequiometria/",
  },
  {
    id: "exp-f-08",
    kind: "formula",
    areaId: "naturezas",
    subject: "Química",
    title: "Definição de pH e pOH",
    prompt: "Como calcular o pH a partir da concentração molar de íons H⁺ a 25 °C?",
    formula: "\\text{pH} = -\\log_{10}[\\text{H}^+] \\quad\\text{e}\\quad \\text{pH} + \\text{pOH} = 14",
    insight: "Cada 1 unidade a menos no pH significa uma solução 10 vezes mais ácida (escala logarítmica!).",
    href: "/naturezas/quimica/equilibrio-quimico/",
  },
  {
    id: "exp-f-09",
    kind: "formula",
    areaId: "naturezas",
    subject: "Química",
    title: "Variação de Entalpia (Termoquímica)",
    prompt: "Como determinar se uma reação é endotérmica ou exotérmica pela entalpia?",
    formula: "\\Delta H = H_{\\text{produtos}} - H_{\\text{reagentes}}",
    insight: "ΔH < 0 libera calor (exotérmica); ΔH > 0 absorve calor (endotérmica). Por ligações: ΔH = Σ(quebradas) − Σ(formadas).",
    href: "/naturezas/quimica/termoquimica/",
  },
  {
    id: "exp-f-10",
    kind: "formula",
    areaId: "exatas",
    subject: "Matemática",
    title: "Soma dos Termos de uma PA Finita",
    prompt: "Como somar rapidamente os n primeiros termos de uma Progressão Aritmética?",
    formula: "S_n = \\frac{(a_1 + a_n) \\cdot n}{2}",
    insight: "Intuição de Gauss: somar extremos equidistantes dá sempre o mesmo valor (a₁ + aₙ), multiplicado por n/2 pares.",
    href: "/exatas/matematica/progressoes-aritmeticas/",
  },
  {
    id: "exp-f-11",
    kind: "formula",
    areaId: "exatas",
    subject: "Matemática",
    title: "Vértice da Parábola (Função Quadrática)",
    prompt: "Onde ocorre o valor máximo ou mínimo de f(x) = ax² + bx + c?",
    formula: "x_V = -\\frac{b}{2a} \\quad\\text{e}\\quad y_V = -\\frac{\\Delta}{4a}",
    insight: "Se a < 0, a concavidade é para baixo e y_V é o máximo (lucro máximo, altura máxima). Se a > 0, y_V é o mínimo.",
    href: "/exatas/matematica/funcao-quadratica/",
  },
  {
    id: "exp-f-12",
    kind: "formula",
    areaId: "exatas",
    subject: "Matemática",
    title: "Propriedade Fundamental dos Logaritmos",
    prompt: "Qual é a equivalência básica entre logaritmo e exponencial?",
    formula: "\\log_a b = x \\iff a^x = b",
    insight: "Condições de existência obrigatórias: base a > 0 com a ≠ 1, e logaritmando b > 0.",
    href: "/exatas/matematica/logaritmos/",
  },
  {
    id: "exp-f-13",
    kind: "formula",
    areaId: "exatas",
    subject: "Geometria",
    title: "Lei dos Cossenos",
    prompt: "Como calcular um lado em qualquer triângulo (mesmo sem ângulo de 90°)?",
    formula: "a^2 = b^2 + c^2 - 2bc\\cos\\alpha",
    insight: "É a generalização do Teorema de Pitágoras: quando α = 90°, cos 90° = 0 e sobra a² = b² + c².",
    href: "/exatas/geometria/lei-dos-senos-e-cossenos/",
  },
  {
    id: "exp-f-14",
    kind: "formula",
    areaId: "exatas",
    subject: "Geometria",
    title: "Volume da Pirâmide e do Cone",
    prompt: "Qual a relação entre o volume de um prisma/cilindro e o de uma pirâmide/cone de mesma base e altura?",
    formula: "V = \\frac{1}{3} \\cdot A_{\\text{base}} \\cdot h",
    insight: "Sólidos com ponta (pirâmide e cone) sempre têm exatamente 1/3 do volume do prisma/cilindro equivalente!",
    href: "/exatas/geometria/prismas-e-piramides/",
  },
  {
    id: "exp-f-15",
    kind: "formula",
    areaId: "exatas",
    subject: "Estatística",
    title: "Probabilidade Condicional",
    prompt: "Como calcular a probabilidade de A ocorrer sabendo que B já ocorreu?",
    formula: "P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}",
    insight: "O evento conhecido B reduz o espaço amostral: o denominador deixa de ser o total geral e vira P(B).",
    href: "/exatas/estatistica/probabilidade-condicional/",
  },
];

const THINKER_CARDS = [
  {
    id: "exp-p-01",
    kind: "pensador",
    areaId: "humanas",
    subject: "Filosofia",
    title: "Sócrates (469–399 a.C.)",
    prompt: "Qual é a diferença entre Ironia e Maiêutica no método socrático?",
    insight: "A Ironia desmonta falsas certezas por perguntas sucessivas; a Maiêutica (“parto das ideias”) conduz o interlocutor a formular conceitos verdadeiros pela própria razão.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Socrates_Louvre.jpg/330px-Socrates_Louvre.jpg",
    initials: "SO",
    href: "/humanas/filosofia/socrates-e-platao/",
  },
  {
    id: "exp-p-02",
    kind: "pensador",
    areaId: "humanas",
    subject: "Filosofia",
    title: "Immanuel Kant (1724–1804)",
    prompt: "O que significa agir pelo Imperativo Categórico em vez do Imperativo Hipotético?",
    insight: "O Imperativo Categórico manda agir por dever universalizável (“como se sua máxima virasse lei para todos”), tratando pessoas sempre como fins em si mesmas — nunca só como meios.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Immanuel_Kant_-_Gemaelde_1.jpg/330px-Immanuel_Kant_-_Gemaelde_1.jpg",
    initials: "IK",
    href: "/humanas/filosofia/kant-e-o-criticismo/",
  },
  {
    id: "exp-p-03",
    kind: "pensador",
    areaId: "humanas",
    subject: "Filosofia",
    title: "Hannah Arendt (1906–1975)",
    prompt: "Por que Hannah Arendt chamou o mal totalitário de “banalidade do mal”?",
    insight: "Ao observar o julgamento de Eichmann, concluiu que atrocidades em massa são operadas não só por monstros sádicos, mas por burocratas comuns que renunciam ao pensamento crítico.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Hannah_Arendt_auf_dem_1._Kulturkritikerkongress%2C_Barbara_Niggl_Radloff%2C_FM-2019-1-5-9-16_%28cropped%29.jpg/330px-Hannah_Arendt_auf_dem_1._Kulturkritikerkongress%2C_Barbara_Niggl_Radloff%2C_FM-2019-1-5-9-16_%28cropped%29.jpg",
    initials: "HA",
    href: "/humanas/filosofia/etica-e-politica-contemporanea/",
  },
  {
    id: "exp-p-04",
    kind: "pensador",
    areaId: "humanas",
    subject: "Filosofia",
    title: "Jean-Paul Sartre (1905–1980)",
    prompt: "O que significa “a existência precede a essência” no existencialismo?",
    insight: "Primeiro o ser humano existe no mundo, sem natureza pré-definida; depois, constrói sua própria essência por meio de suas escolhas — estamos “condenados a ser livres”.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Jean_Paul_Sartre_1965.jpg/330px-Jean_Paul_Sartre_1965.jpg",
    initials: "JS",
    href: "/humanas/filosofia/existencialismo/",
  },
  {
    id: "exp-p-05",
    kind: "pensador",
    areaId: "humanas",
    subject: "Filosofia",
    title: "Aristóteles (384–322 a.C.)",
    prompt: "Como Aristóteles define a virtude na Ética a Nicômaco?",
    insight: "A virtude é um hábito construído pela prática da justa medida (meio-termo racional) entre dois vícios — o excesso e a falta — visando a felicidade plena (eudaimonia).",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Aristotle_Altemps_Inv8575.jpg/330px-Aristotle_Altemps_Inv8575.jpg",
    initials: "AR",
    href: "/humanas/filosofia/aristoteles/",
  },
  {
    id: "exp-p-06",
    kind: "pensador",
    areaId: "humanas",
    subject: "Sociologia",
    title: "Émile Durkheim (1858–1917)",
    prompt: "Quais são as 3 características obrigatórias de um Fato Social?",
    insight: "Exterioridade (existe fora da consciência individual), Coercitividade (impõe sanções legais ou morais) e Generalidade (repete-se na maioria do grupo).",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/%C3%89mile_Durkheim.jpg/330px-%C3%89mile_Durkheim.jpg",
    initials: "ED",
    href: "/humanas/sociologia/durkheim/",
  },
  {
    id: "exp-p-07",
    kind: "pensador",
    areaId: "humanas",
    subject: "Sociologia",
    title: "Karl Marx (1818–1883)",
    prompt: "Qual é a diferença entre Mais-Valia Absoluta e Mais-Valia Relativa?",
    insight: "A absoluta amplia o excedente prolongando a jornada de trabalho; a relativa reduz o tempo de trabalho necessário usando máquinas e maior produtividade.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Karl_Marx_by_John_Jabez_Edwin_Mayall_1875_-_Restored.png/330px-Karl_Marx_by_John_Jabez_Edwin_Mayall_1875_-_Restored.png",
    initials: "KM",
    href: "/humanas/sociologia/marx/",
  },
  {
    id: "exp-p-08",
    kind: "pensador",
    areaId: "humanas",
    subject: "Sociologia",
    title: "Auguste Comte (1798–1857)",
    prompt: "Quais são os 3 estágios da Lei dos Três Estados no Positivismo?",
    insight: "Teológico (explicação por forças divinas), Metafísico (entidades abstratas/filosóficas) e Positivo (observação científica empírica e leis verificáveis).",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Auguste_Comte.jpg/330px-Auguste_Comte.jpg",
    initials: "AC",
    href: "/humanas/sociologia/comte-e-o-positivismo/",
  },
];

const REPERTORIO_CARDS = [
  {
    id: "exp-r-01",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "Constituição Federal de 1988 · Art. 6º",
    prompt: "Quando usar o Art. 6º da Constituição como repertório curinga na Redação?",
    insight: "Garante direitos sociais (educação, saúde, moradia, trabalho, lazer, segurança e assistência). Ideal para contrastar a garantia legal com a negligência prática do Estado.",
    href: "/outros/redacao/banco-de-repertorios/",
  },
  {
    id: "exp-r-02",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "Zygmunt Bauman · Instituições Zumbis",
    prompt: "Como aplicar “Instituições Zumbis” de Bauman em temas sociais?",
    insight: "Designa instituições que continuam existindo formalmente, mas perderam eficácia prática na modernidade líquida — ótimo para discutir falhas em políticas públicas e educação.",
    href: "/outros/redacao/banco-de-repertorios/",
  },
  {
    id: "exp-r-03",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "Gilberto Dimenstein · Cidadão de Papel",
    prompt: "Por que “O Cidadão de Papel” é um dos repertórios mais versáteis do ENEM?",
    insight: "Mostra que, embora o Brasil possua leis avançadas, boa parte da população não usufrui desses direitos na prática — perfeito para qualquer tema sobre desigualdade e acesso.",
    href: "/outros/redacao/banco-de-repertorios/",
  },
  {
    id: "exp-r-04",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "Graciliano Ramos · Vidas Secas",
    prompt: "Em quais eixos temáticos citar “Vidas Secas” na argumentação?",
    insight: "Retrata a exclusão social, a vulnerabilidade climática, a ausência do Estado e o silenciamento linguístico de Fabiano — forte para temas de pobreza, seca, educação e invisibilidade.",
    href: "/outros/literatura/modernismo-segunda-e-terceira-fases/",
  },
  {
    id: "exp-r-05",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "Byung-Chul Han · Sociedade do Cansaço",
    prompt: "Como usar Byung-Chul Han em temas de saúde mental, trabalho ou redes sociais?",
    insight: "Explica que o sujeito contemporâneo se autoexplora em busca de hiperprodutividade, gerando esgotamento (burnout), ansiedade e perda da contemplação.",
    href: "/outros/redacao/banco-de-repertorios/",
  },
  {
    id: "exp-r-06",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "Paulo Freire · Educação Libertadora",
    prompt: "Qual é o argumento central de Paulo Freire para temas de educação e cidadania?",
    insight: "“Se a educação sozinha não transforma a sociedade, sem ela tampouco a sociedade muda.” Fundamenta propostas de intervenção focadas em consciência crítica e autonomia.",
    href: "/outros/redacao/banco-de-repertorios/",
  },
  {
    id: "exp-r-07",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "Ailton Krenak · Ideias para Adiar o Fim do Mundo",
    prompt: "Como empregar Ailton Krenak em temas ambientais ou indígenas?",
    insight: "Critica a ilusão de que a humanidade está separada da natureza e propõe reconectar cultura, território e sustentabilidade para frear a crise ecológica.",
    href: "/outros/redacao/banco-de-repertorios/",
  },
  {
    id: "exp-r-08",
    kind: "repertorio",
    areaId: "outros",
    subject: "Redação",
    title: "5 Elementos Obrigatórios da Competência 5",
    prompt: "Qual checklist garante 200 pontos na Proposta de Intervenção do ENEM?",
    insight: "Agente (quem faz) + Ação (o quê) + Meio/Modo (por intermédio de quê) + Finalidade (a fim de quê) + Detalhamento de pelo menos um desses 4 elementos, respeitando os Direitos Humanos.",
    href: "/outros/redacao/conclusao-e-proposta-de-intervencao/",
  },
];

function inferKindFromTag(tag) {
  const t = String(tag || "").toLowerCase();
  if (t.includes("pegadinha") || t.includes("exce")) return "pegadinha";
  return "conceito";
}

function loadCuratedFlashcardExploreCards() {
  if (!fs.existsSync(FLASHCARDS_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(FLASHCARDS_FILE, "utf8"));
  const decks = data?.decks || {};
  const byArea = { humanas: [], exatas: [], naturezas: [], outros: [] };

  for (const [key, entry] of Object.entries(decks)) {
    const cards = Array.isArray(entry) ? entry : entry?.cards || [];
    const parts = key.split("/");
    const areaId = entry?.areaId || parts[0] || "outros";
    if (!byArea[areaId]) continue;
    const subject = entry?.subject || parts[1] || "Estudo";
    const href = `/${key}/`;

    // Pega até 2 cards de maior impacto por aula (priorizando Pegadinha/Exceção + Conceito)
    const sorted = [...cards].sort((a, b) => {
      const aTrap = /pegadinha|exce/i.test(String(a.tag || "")) ? 0 : 1;
      const bTrap = /pegadinha|exce/i.test(String(b.tag || "")) ? 0 : 1;
      return aTrap - bTrap;
    });

    let picked = 0;
    for (let i = 0; i < sorted.length && picked < 2; i++) {
      const c = sorted[i];
      const front = String(c.front || "").trim();
      const back = String(c.back || "").trim();
      if (front.length < 18 || back.length < 24) continue;
      byArea[areaId].push({
        id: `exp-fc-${key.replace(/[^a-z0-9]/gi, "-")}-${i}`,
        kind: inferKindFromTag(c.tag),
        areaId,
        subject,
        title: `${subject} · ${String(c.tag || "Conceito")}`,
        prompt: front.slice(0, 190),
        insight: back.slice(0, 320),
        href,
      });
      picked++;
    }
  }

  // Seleciona até 38 por área para manter equilíbrio e JSON enxuto (< 120 KB)
  return [
    ...byArea.humanas.slice(0, 38),
    ...byArea.exatas.slice(0, 38),
    ...byArea.naturezas.slice(0, 38),
    ...byArea.outros.slice(0, 38),
  ];
}

const curatedCards = loadCuratedFlashcardExploreCards();
const buckets = {
  humanas: [],
  exatas: [],
  naturezas: [],
  outros: [],
};

for (const c of [...ICONIC_FORMULAS, ...THINKER_CARDS, ...REPERTORIO_CARDS, ...curatedCards]) {
  if (buckets[c.areaId]) buckets[c.areaId].push(c);
}

// Intercala equilibradamente as 4 áreas para máxima variedade dopaminérgica
const interleaved = [];
const maxLen = Math.max(
  buckets.humanas.length,
  buckets.exatas.length,
  buckets.naturezas.length,
  buckets.outros.length,
);
const order = ["naturezas", "humanas", "exatas", "outros"];
for (let i = 0; i < maxLen; i++) {
  for (const area of order) {
    if (buckets[area][i]) interleaved.push(buckets[area][i]);
  }
}

const finalCards = interleaved.slice(0, 180);
fs.writeFileSync(OUT_FILE, JSON.stringify(finalCards), "utf8");
const sizeKb = (fs.statSync(OUT_FILE).size / 1024).toFixed(1);
console.log(`Generated ${finalCards.length} explore cards -> ${OUT_FILE} (${sizeKb} KB)`);
