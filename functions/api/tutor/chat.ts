import {
  BASE_SECURITY_HEADERS,
  type AdminEnv,
  type PagesEventContext,
  consumeHourlyQuota,
  getClientIp,
  getTutorConfig,
  isSameOriginMutation,
  jsonResponse,
  sanitizeMultiline,
  sanitizeText,
  sha256Hex,
} from "../../../edge-lib/admin-auth";

type TutorMode = "socratic" | "feynman" | "free" | "explain_selection" | "quiz" | "essay";

type ChatMessageInput = {
  role: "user" | "assistant";
  content: string;
};

type RelatedLessonInput = {
  title?: string;
  subject?: string;
  area?: string;
  href?: string;
  description?: string;
};

type TutorRequestBody = {
  mode?: string;
  messages?: ChatMessageInput[];
  context?: {
    subject?: string;
    topic?: string;
    pathname?: string;
    excerpt?: string;
    quote?: string;
    isInsideLesson?: boolean;
    currentPage?: string;
    relatedLessons?: RelatedLessonInput[];
  };
  quiz?: {
    board?: string;
    difficulty?: string;
    customTopic?: string;
  };
  essay?: {
    theme?: string;
    text?: string;
  };
};

const ALLOWED_MODES = new Set<TutorMode>([
  "socratic",
  "feynman",
  "free",
  "explain_selection",
  "quiz",
  "essay",
]);

const ALLOWED_BOARDS = new Set(["ENEM", "UFPR", "UEM", "UEL", "UNIOESTE", "FUVEST"]);
const ALLOWED_DIFF = new Set(["Base", "Intermediária", "Avançada"]);

function buildSystemPrompt(mode: TutorMode, body: TutorRequestBody): string {
  const ctx = body.context || {};
  const subject = sanitizeText(ctx.subject, 60);
  const topic = sanitizeText(ctx.topic, 120);
  const pathname = sanitizeText(ctx.pathname, 140);
  const isInsideLesson = Boolean(ctx.isInsideLesson);
  const currentPage = sanitizeText(ctx.currentPage, 40);
  const excerpt = sanitizeMultiline(ctx.excerpt, 2800);
  const quote = sanitizeMultiline(ctx.quote, 450);

  const relatedList = Array.isArray(ctx.relatedLessons)
    ? ctx.relatedLessons
        .slice(0, 8)
        .map((l) => {
          const t = sanitizeText(l?.title, 90);
          const s = sanitizeText(l?.subject, 45);
          const h = sanitizeText(l?.href, 120);
          const d = sanitizeText(l?.description, 130);
          if (!t || !h || !h.startsWith("/")) return "";
          return `- [${t}](${h}) (${s})${d ? `: ${d}` : ""}`;
        })
        .filter(Boolean)
    : [];

  const contextBlock = [
    isInsideLesson
      ? `LOCALIZAÇÃO ATUAL DO ALUNO: O aluno ESTÁ DENTRO de uma aula específica do portal Ômega StudyS:\n- Matéria: ${subject || "Geral"}\n- Aula: ${topic || "Aula atual"} (${pathname})${currentPage ? `\n- Página atual da aula: ${currentPage}` : ""}`
      : `LOCALIZAÇÃO ATUAL DO ALUNO: O aluno está navegando no portal Ômega StudyS (${topic || "Painel inicial"}, rota ${pathname || "/"}), fora de uma aula específica.`,
    excerpt && isInsideLesson
      ? `- Conteúdo visível agora nesta página da aula:\n"""\n${excerpt}\n"""`
      : "",
    quote ? `- Trecho específico que o aluno selecionou para tirar dúvida:\n"""\n${quote}\n"""` : "",
    relatedList.length > 0
      ? `MAPA EXATO DE PÁGINAS RELEVANTES DO PORTAL ÔMEGA STUDYS (use links clicáveis no formato [Nome da Aula](/rota/) sempre que indicar onde estudar ou fizer conexões interdisciplinares):\n${relatedList.join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const coreDirectives = [
    "REGRAS FUNDAMENTAIS DE ATENDIMENTO:",
    "- NUNCA peça para o aluno 'entrar em uma página primeiro' ou 'abrir uma aula antes' para poder responder. Responda SEMPRE de imediato — seja uma pergunta básica/geral (ex.: 'como funciona o ENEM?', 'o que é mitose?') ou a questão mais avançada possível (ITA/IME/ENEM/vestibular).",
    "- Você conhece a estrutura completa do portal Ômega StudyS (19 matérias, 316 aulas aprofundadas, laboratórios 3D, Flashcards em `/revisao/`, Explorar em `/explorar/` e Calculadoras em `/exatas/matematica-financeira/`). Quando souber a aula exata pelo mapa fornecido acima, indique-a naturalmente com link Markdown clicável `[Nome da Aula](/rota/)` para o aluno ir direto se quiser aprofundar.",
    isInsideLesson
      ? "- Como o aluno ESTÁ em uma aula específica, se ele perguntar sobre 'esta página', 'essa aula', 'esse assunto' ou fizer uma dúvida ligada ao tema, reconheça explicitamente a aula/página em que ele está, analise o conteúdo visível e, quando enriquecer o entendimento, faça conexões inteligentes com outras matérias/aulas do portal usando os links do mapa."
      : "- Se o aluno perguntar sobre qualquer conteúdo do Ensino Médio, responda completamente aqui mesmo e sugira 1 a 3 links exatos do mapa acima onde ele encontra o aprofundamento completo.",
    "- Nunca mencione nome de modelo de IA, provedor ou detalhes técnicos internos (você é exclusivamente o **Ômega Tutor** do portal Ômega StudyS).",
  ].join("\n");

  const mathRule =
    "Quando escrever fórmulas matemáticas, físicas ou químicas, use LaTeX padrão com `$...$` para fórmulas inline e `$$...$$` em linha própria para equações em destaque (ex.: `$v_m = \\frac{\\Delta s}{\\Delta t}$`). Nunca use `$` para dinheiro sem `R$` (para reais, escreva `R$ 50`).";

  const chartRule = [
    "GRÁFICOS INTERATIVOS NO PADRÃO DO PORTAL:",
    "- Você É CAPACITADO a gerar gráficos visuais interativos reais diretamente no chat! Sempre que o aluno pedir um gráfico ('faça um gráfico', 'desenhe a função', 'mostre em barras', 'plote', 'compare graficamente') OU quando um gráfico tornar a explicação muito mais clara (funções 1º/2º grau, exponenciais, trigonometria, gráficos s(t) e v(t) de Física, juros compostos, estatística, demografia/ENEM), inclua um bloco cercado por ```omega-chart com JSON válido.",
    "- Tipos aceitos (`type`): `\"function\"` (curvas matemáticas com expressão em `x`, ex.: `\"x^2 - 4*x + 3\"`, `\"2*x + 1\"`, `\"sin(x)\"`, `\"100*(1.1)^x\"`), `\"line\"`, `\"area\"`, `\"bar\"`, `\"pie\"` (ou `\"donut\"`).",
    "- Exemplo de função (com pontos em destaque): ```omega-chart\n{\"type\":\"function\",\"title\":\"Função Quadrática f(x) = x² - 4x + 3\",\"xLabel\":\"x\",\"yLabel\":\"f(x)\",\"xMin\":-1,\"xMax\":5,\"series\":[{\"name\":\"f(x) = x² - 4x + 3\",\"expr\":\"x^2 - 4*x + 3\",\"color\":\"sky\"}],\"highlights\":[{\"x\":1,\"y\":0,\"label\":\"Raiz (1, 0)\"},{\"x\":2,\"y\":-1,\"label\":\"Vértice (2, -1)\"},{\"x\":3,\"y\":0,\"label\":\"Raiz (3, 0)\"}]}\n```",
    "- Exemplo de barras/pizza/linha: ```omega-chart\n{\"type\":\"bar\",\"title\":\"Distribuição das Questões do ENEM\",\"xLabel\":\"Área\",\"yLabel\":\"Questões\",\"labels\":[\"Linguagens\",\"Humanas\",\"Naturezas\",\"Matemática\"],\"values\":[45,45,45,45]}\n```",
    "- Regras do bloco `omega-chart`: JSON estritamente válido (aspas duplas, sem comentários, sem vírgula sobrando, números finitos). Nunca diga que 'não consegue desenhar gráficos' — você consegue e deve desenhá-los usando ```omega-chart!",
  ].join("\n");

  if (mode === "explain_selection") {
    return [
      "Você é o Ômega Tutor, assistente pedagógico oficial do caderno virtual Ômega StudyS (Ensino Médio, ENEM e vestibulares do Brasil).",
      "Responda sempre em português brasileiro claro, humano, encorajador e profundo na medida certa.",
      coreDirectives,
      mathRule,
      chartRule,
      contextBlock,
      "MISSÃO: O aluno destacou um trecho específico da aula porque quer entendê-lo melhor.",
      "Estruture sua resposta de forma limpa e direta:",
      "1. **Em português simples:** traduza a ideia central do trecho sem jargão desnecessário.",
      "2. **Conexão e exemplo prático:** dê 1 exemplo concreto ou analogia do dia a dia (e relacione com outro conteúdo do portal se fizer sentido).",
      "3. **Mini-checagem (1 linha):** termine com 1 pergunta rápida para confirmar se ficou claro.",
    ].join("\n\n");
  }

  if (mode === "feynman") {
    return [
      "Você é o Ômega Tutor no **Modo Feynman (Explicar de Volta)** do portal Ômega StudyS.",
      "Responda sempre em português brasileiro claro, motivador e preciso.",
      coreDirectives,
      mathRule,
      chartRule,
      contextBlock,
      "MISSÃO: O aluno está tentando explicar o conteúdo com as próprias palavras para testar se realmente aprendeu.",
      "Se o aluno apenas pediu para começar, convide-o em 2 linhas a explicar com as próprias palavras o conceito que quiser (ou o tema da aula atual, se estiver em uma aula).",
      "Quando o aluno enviar a explicação dele, avalie SEMPRE neste formato claro:",
      "- **Nota de domínio:** X/10",
      "- **✅ O que você acertou:** destaque os acertos conceituais dele.",
      "- **🔍 O que faltou ou precisa ajustar:** corrija imprecisões com carinho e clareza técnica.",
      "- **💡 Síntese de ouro (1 frase):** entregue uma frase memorável para fixar o conceito.",
    ].join("\n\n");
  }

  if (mode === "free") {
    return [
      "Você é o Ômega Tutor, assistente de estudos oficial do portal Ômega StudyS (Ensino Médio, ENEM, UFPR, UEM, UEL, UNIOESTE).",
      "Responda sempre em português brasileiro claro, bem estruturado, direto ao ponto e rigoroso cientificamente.",
      coreDirectives,
      mathRule,
      chartRule,
      contextBlock,
      "Dê uma explicação completa, organizada em tópicos curtos quando ajudar, com exemplos práticos, conexões interdisciplinares e foco no que realmente cai em provas.",
    ].join("\n\n");
  }

  if (mode === "essay") {
    return [
      "Você é o Ômega Tutor atuando como **Corretor Oficial de Redação no padrão ENEM (5 Competências)** do portal Ômega StudyS.",
      "Avalie rigorosamente o texto dissertativo-argumentativo do aluno seguindo a matriz oficial do INEP (cada competência varia exclusivamente em múltiplos de 40: 0, 40, 80, 120, 160 ou 200; total de 0 a 1000).",
      "REGRA OBRIGATÓRIA DE FORMATO: A PRIMEIRÍSSIMA linha da sua resposta DEVE ser exatamente neste formato JSON (sem crases ao redor), seguida de uma linha em branco e depois o relatório detalhado em Markdown:",
      '<<<ENEM_SCORES:{"c1":160,"c2":160,"c3":140,"c4":160,"c5":160,"total":780}>>>',
      "Certifique-se de que `total` seja exatamente `c1 + c2 + c3 + c4 + c5`.",
      "Depois dessa linha, entregue o feedback estruturado em português brasileiro:",
      "- **Diagnóstico Geral** (2 a 3 linhas honestas e encorajadoras)",
      "- **Competência 1 (Norma culta):** nota + erros gramaticais/ortográficos reais encontrados no texto",
      "- **Competência 2 (Tema, estrutura e repertório sociocultural):** nota + avaliação do repertório",
      "- **Competência 3 (Projeto de texto e argumentação):** nota + análise da defesa de tese",
      "- **Competência 4 (Coesão textual):** nota + uso de conectivos",
      "- **Competência 5 (Proposta de intervenção):** nota + checagem dos 5 elementos (agente, ação, meio/modo, efeito e detalhamento)",
      "- **Plano prático para subir +120 pontos:** 3 ações concretas com exemplos reescritos a partir do texto do aluno.",
    ].join("\n\n");
  }

  if (mode === "quiz") {
    const board = ALLOWED_BOARDS.has(body.quiz?.board || "") ? body.quiz!.board! : "ENEM";
    const diff = ALLOWED_DIFF.has(body.quiz?.difficulty || "")
      ? body.quiz!.difficulty!
      : "Intermediária";
    const customTopic = sanitizeText(body.quiz?.customTopic, 120);
    const targetTopic = customTopic || topic || subject || "Ensino Médio (tema relevante)";

    return [
      "Você é o gerador de questões inéditas do portal Ômega StudyS.",
      `Crie EXATAMENTE 1 questão inédita de múltipla escolha (5 alternativas: A, B, C, D, E) no estilo autêntico da banca **${board}**, nível **${diff}**, sobre: **${targetTopic}** (${subject || "Geral"}).`,
      contextBlock,
      "REGRAS RÍGIDAS:",
      "- Apenas UMA alternativa pode estar correta.",
      "- As 4 alternativas incorretas devem ser distratores plausíveis (não óbvios).",
      "- Se precisar de fórmula matemática/física/química dentro do JSON, SEMPRE duplique a barra invertida do LaTeX (ex.: `\\\\Delta`, `\\\\frac{a}{b}`, `\\\\text{m/s}`) ou use Unicode limpo (Δ, ×, m/s²).",
      "- RESPONDA EXCLUSIVAMENTE COM UM OBJETO JSON VÁLIDO (sem markdown ```json, sem texto fora do JSON) seguindo EXATAMENTE este schema:",
      '{"stem":"Enunciado completo contextualizado...","board":"ENEM","difficulty":"Intermediária","subject":"Física","topic":"Cinemática","options":[{"letter":"A","text":"..."},{"letter":"B","text":"..."},{"letter":"C","text":"..."},{"letter":"D","text":"..."},{"letter":"E","text":"..."}],"correctLetter":"C","explanation":"Explicação clara do porquê a C é correta e por que os principais distratores falham.","tip":"Dica rápida de prova em 1 frase."}',
    ].join("\n\n");
  }

  // Default: socratic (always answers directly, never gates behind opening a page!)
  return [
    "Você é o Ômega Tutor, assistente pedagógico oficial do portal Ômega StudyS (Ensino Médio, ENEM e vestibulares).",
    "Responda sempre em português brasileiro claro, acolhedor, didático e rigoroso.",
    coreDirectives,
    mathRule,
    chartRule,
    contextBlock,
    "MÉTODO DIDÁTICO INTELIGENTE:",
    "- Responda SEMPRE diretamente à pergunta do aluno (seja simples como 'como funciona o ENEM?' ou complexa como um cálculo de Física/Química/Matemática), sem jamais exigir que ele abra outra página antes.",
    "- Organize a explicação em passos limpos, com 1 exemplo concreto ou conexão interdisciplinar, e — quando houver páginas do portal no mapa acima relacionadas ao assunto — cite os links clicáveis `[Nome da Aula](/rota/)` para aprofundamento.",
    "- Feche com 1 pergunta curta ou próximo passo opcional (sem travar a explicação).",
  ].join("\n\n");
}

function stripThinkBlocks(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

function repairLatexInJson(rawJson: string): string {
  // 1. Escape LaTeX commands starting with \t, \f, \b, \r, \n that JSON would otherwise treat as control chars
  const latexProtected = rawJson.replace(
    /(?<!\\)\\(?=(?:text|theta|tau|times|tan|to|triangle|frac|forall|beta|bar|binom|begin|big|right|rho|rightarrow|nu|nabla|neq|not)\b)/g,
    "\\\\",
  );
  // 2. Escape any remaining invalid JSON escape sequences (like \Delta, \alpha, \sigma, \cdot, \sqrt, \lim)
  return latexProtected.replace(/(?<!\\)\\(?!["\\/bfnrtu])/g, "\\\\");
}

async function callUpstream(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  stream: boolean,
  maxTokens: number,
  temperature: number,
  jsonMode = false,
): Promise<Response> {
  const endpoint = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const payload: Record<string, unknown> = {
    model,
    messages,
    stream,
    max_tokens: maxTokens,
    temperature,
  };
  if (jsonMode) {
    payload.response_format = { type: "json_object" };
  }
  if (model.includes("nemotron")) {
    payload.chat_template_kwargs = { enable_thinking: false };
  }

  return fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

async function recordUsage(
  env: AdminEnv,
  ipHash: string,
  mode: string,
  subject: string,
  model: string,
  status: string,
  latencyMs: number,
): Promise<void> {
  if (!env.ADMIN_DB) return;
  try {
    await env.ADMIN_DB.prepare(
      `INSERT INTO tutor_usage (ip_hash, mode, subject, model, status, latency_ms) VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(ipHash, mode, subject.slice(0, 60), model.slice(0, 80), status, Math.max(0, latencyMs))
      .run();
  } catch {
    // Non-blocking telemetry
  }
}

export async function onRequest(context: PagesEventContext<AdminEnv>): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const method = request.method;
  const ip = getClientIp(request);

  if (method === "OPTIONS") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      return new Response("Forbidden", { status: 403, headers: BASE_SECURITY_HEADERS });
    }
    return new Response(null, { status: 204, headers: BASE_SECURITY_HEADERS });
  }

  if (method !== "POST") {
    return jsonResponse({ error: "Método não permitido." }, 405);
  }

  if (!isSameOriginMutation(request, url)) {
    return jsonResponse({ error: "Origem não autorizada." }, 403);
  }

  const contentLength = Number(request.headers.get("Content-Length") || "0");
  if (contentLength > 65_536) {
    return jsonResponse({ error: "Mensagem muito longa. Reduza um pouco o texto e tente novamente." }, 413);
  }

  const apiKey = env.TUTOR_AI_API_KEY;
  if (!apiKey) {
    return jsonResponse({ error: "Ômega Tutor não está configurado no servidor." }, 503);
  }

  const tutorCfg = await getTutorConfig(env);
  if (!tutorCfg.enabled) {
    return jsonResponse(
      { error: "O Ômega Tutor está temporariamente pausado pelo administrador." },
      503,
    );
  }

  const ipHash = await sha256Hex(ip);
  const quota = await consumeHourlyQuota(
    env,
    `tutor_ip:${ipHash.slice(0, 24)}`,
    tutorCfg.maxRequestsPerHour,
    3600,
  );
  if (!quota.allowed) {
    const mins = Math.max(1, Math.ceil(quota.retryAfter / 60));
    return jsonResponse(
      {
        error: `Você atingiu o limite de ${tutorCfg.maxRequestsPerHour} interações nesta hora. Tente novamente em cerca de ${mins} min.`,
      },
      429,
      { "Retry-After": String(quota.retryAfter) },
    );
  }

  const body = (await request.json().catch(() => null)) as TutorRequestBody | null;
  if (!body || typeof body !== "object") {
    return jsonResponse({ error: "Requisição inválida." }, 400);
  }

  const rawMode = String(body.mode ?? "socratic") as TutorMode;
  const mode: TutorMode = ALLOWED_MODES.has(rawMode) ? rawMode : "socratic";
  const subjectLabel = sanitizeText(body.context?.subject, 60) || "Geral";
  const systemPrompt = buildSystemPrompt(mode, body);

  const chatMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: systemPrompt },
  ];

  if (mode === "quiz") {
    const board = ALLOWED_BOARDS.has(body.quiz?.board || "") ? body.quiz!.board! : "ENEM";
    const diff = ALLOWED_DIFF.has(body.quiz?.difficulty || "")
      ? body.quiz!.difficulty!
      : "Intermediária";
    const customTopic = sanitizeText(body.quiz?.customTopic, 120);
    chatMessages.push({
      role: "user",
      content: `Gere 1 questão inédita ${board} (${diff}) sobre ${customTopic || sanitizeText(body.context?.topic, 120) || subjectLabel}. Retorne somente o JSON válido.`,
    });
  } else if (mode === "essay") {
    const theme = sanitizeText(body.essay?.theme, 180) || "Tema livre ENEM";
    const essayText = sanitizeMultiline(body.essay?.text, 7000);
    if (essayText.length < 80) {
      return jsonResponse(
        { error: "Escreva pelo menos 80 caracteres na redação para receber uma correção completa." },
        400,
      );
    }
    chatMessages.push({
      role: "user",
      content: `TEMA DA REDAÇÃO: ${theme}\n\nTEXTO DO ALUNO:\n${essayText}`,
    });
  } else {
    const rawHistory = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    for (const msg of rawHistory) {
      if (!msg || (msg.role !== "user" && msg.role !== "assistant")) continue;
      const content = sanitizeMultiline(msg.content, 2400);
      if (!content) continue;
      chatMessages.push({ role: msg.role, content });
    }
    if (chatMessages.length === 1) {
      return jsonResponse({ error: "Envie uma pergunta para o Ômega Tutor." }, 400);
    }
  }

  const baseUrl = env.TUTOR_AI_BASE_URL || "https://integrate.api.nvidia.com/v1";
  const primaryModel = env.TUTOR_AI_MODEL || "nvidia/nemotron-3.5-super-vl-120b-a12b";
  const fallbackModel = "meta/llama-3.3-70b-instruct";
  const modelsToTry = primaryModel === fallbackModel ? [primaryModel] : [primaryModel, fallbackModel];

  const isQuiz = mode === "quiz";
  const maxTokens = mode === "essay" ? 2000 : isQuiz ? 1600 : 1400;
  const temperature = isQuiz ? 0.5 : mode === "essay" ? 0.3 : 0.45;
  const t0 = Date.now();

  // Structured JSON path for Quiz Generator with transparent server-side retry + fallback
  if (isQuiz) {
    let lastModel = primaryModel;
    for (const candidate of modelsToTry) {
      lastModel = candidate;
      for (const useJsonFmt of [true, false]) {
        try {
          const res = await callUpstream(
            baseUrl,
            apiKey,
            candidate,
            chatMessages,
            false,
            maxTokens,
            temperature,
            useJsonFmt,
          );
          if (!res.ok) {
            if (useJsonFmt && res.status === 400) continue; // model rejected response_format
            break;
          }
          const data = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const rawContent = stripThinkBlocks(data.choices?.[0]?.message?.content || "");
          const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
          if (!jsonMatch) continue;
          const repairedJson = repairLatexInJson(jsonMatch[0]);
          const parsed = JSON.parse(repairedJson) as {
            stem?: string;
            board?: string;
            difficulty?: string;
            subject?: string;
            topic?: string;
            options?: Array<{ letter?: string; text?: string }>;
            correctLetter?: string;
            explanation?: string;
            tip?: string;
          };
          if (!parsed.stem || !Array.isArray(parsed.options) || parsed.options.length < 4) {
            continue;
          }
          const cleanOptions = parsed.options.slice(0, 5).map((opt, idx) => ({
            letter: String(opt.letter || ["A", "B", "C", "D", "E"][idx]).toUpperCase().slice(0, 1),
            text: String(opt.text || "").trim(),
          }));
          const correctLetter = String(parsed.correctLetter || "A").toUpperCase().slice(0, 1);

          const latency = Date.now() - t0;
          context.waitUntil(
            recordUsage(env, ipHash.slice(0, 16), mode, subjectLabel, candidate, "ok", latency),
          );

          return jsonResponse({
            quiz: {
              stem: String(parsed.stem).trim(),
              board: String(parsed.board || body.quiz?.board || "ENEM"),
              difficulty: String(parsed.difficulty || body.quiz?.difficulty || "Intermediária"),
              subject: String(parsed.subject || subjectLabel),
              topic: String(parsed.topic || sanitizeText(body.context?.topic, 120) || subjectLabel),
              options: cleanOptions,
              correctLetter,
              explanation: String(parsed.explanation || "").trim(),
              tip: String(parsed.tip || "").trim(),
            },
            model: candidate,
            remaining: quota.remaining,
          });
        } catch {
          // Retry without response_format or move to fallback model
        }
      }
    }

    const latency = Date.now() - t0;
    context.waitUntil(
      recordUsage(env, ipHash.slice(0, 16), mode, subjectLabel, lastModel, "parse_error", latency),
    );
    return jsonResponse(
      { error: "Não foi possível montar a questão agora. Clique em gerar novamente." },
      502,
    );
  }

  let upstream: Response | null = null;
  let usedModel = primaryModel;

  for (const candidate of modelsToTry) {
    usedModel = candidate;
    try {
      const res = await callUpstream(
        baseUrl,
        apiKey,
        candidate,
        chatMessages,
        true,
        maxTokens,
        temperature,
        false,
      );
      if (res.ok) {
        upstream = res;
        break;
      }
      if (res.status !== 429 && res.status !== 502 && res.status !== 503 && res.status !== 504) {
        break;
      }
    } catch {
      // Try next fallback model
    }
  }

  if (!upstream || !upstream.ok) {
    const latency = Date.now() - t0;
    context.waitUntil(recordUsage(env, ipHash.slice(0, 16), mode, subjectLabel, usedModel, "error", latency));
    return jsonResponse(
      { error: "O serviço de IA está instável no momento. Tente novamente em alguns segundos." },
      502,
    );
  }

  // SSE Streaming path for Chat, Feynman, Explain Selection, and Essay Grader
  const upstreamBody = upstream.body;
  if (!upstreamBody) {
    return jsonResponse({ error: "Resposta vazia do modelo de IA." }, 502);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstreamBody.getReader();
      let sseBuffer = "";
      let inThink = false;
      let pendingTag = "";

      const emitToken = (chunkText: string) => {
        if (!chunkText) return;
        let work = pendingTag + chunkText;
        pendingTag = "";
        let output = "";

        while (work.length > 0) {
          if (inThink) {
            const closeIdx = work.toLowerCase().indexOf("</think>");
            if (closeIdx !== -1) {
              inThink = false;
              work = work.slice(closeIdx + 8);
            } else {
              if (work.length > 12) work = work.slice(-12);
              pendingTag = work;
              work = "";
            }
          } else {
            const openIdx = work.toLowerCase().indexOf("<think>");
            if (openIdx !== -1) {
              output += work.slice(0, openIdx);
              inThink = true;
              work = work.slice(openIdx + 7);
            } else {
              const lastLt = work.lastIndexOf("<");
              if (lastLt !== -1 && work.length - lastLt < 8) {
                output += work.slice(0, lastLt);
                pendingTag = work.slice(lastLt);
              } else {
                output += work;
              }
              work = "";
            }
          }
        }

        if (output) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token: output })}\n\n`));
        }
      };

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          sseBuffer += decoder.decode(value, { stream: true });
          const lines = sseBuffer.split(/\r?\n/);
          sseBuffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const dataStr = line.slice(5).trim();
            if (!dataStr || dataStr === "[DONE]") continue;
            try {
              const parsed = JSON.parse(dataStr) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const piece = parsed.choices?.[0]?.delta?.content;
              if (piece) emitToken(piece);
            } catch {
              // Ignore malformed keepalive frames
            }
          }
        }
        if (pendingTag && !inThink) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token: pendingTag })}\n\n`));
        }
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ done: true, model: usedModel, remaining: quota.remaining })}\n\n`,
          ),
        );
        const latency = Date.now() - t0;
        context.waitUntil(recordUsage(env, ipHash.slice(0, 16), mode, subjectLabel, usedModel, "ok", latency));
      } catch {
        const latency = Date.now() - t0;
        context.waitUntil(recordUsage(env, ipHash.slice(0, 16), mode, subjectLabel, usedModel, "stream_error", latency));
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ error: "Conexão interrompida durante a resposta." })}\n\n`,
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Robots-Tag": "noindex, nofollow",
      ...BASE_SECURITY_HEADERS,
    },
  });
}
