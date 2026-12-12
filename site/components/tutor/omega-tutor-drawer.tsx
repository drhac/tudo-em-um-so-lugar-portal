"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  BookmarkX,
  Brain,
  Check,
  CheckCircle2,
  ChevronsLeft,
  ChevronsRight,
  ClipboardCheck,
  Copy,
  FilePenLine,
  GraduationCap,
  GripHorizontal,
  HelpCircle,
  Loader2,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import {
  ALL_CATALOG_LESSONS,
  TOTAL_CATALOG_LESSONS,
  getCatalogLessonByHref,
} from "@/lib/catalog-index";
import {
  addErrorNotebookItem,
  addSavedEssay,
  clearTutorThread,
  parseEnemScoresFromText,
  readErrorNotebook,
  readSavedEssays,
  readTutorThreads,
  removeErrorNotebookItem,
  removeSavedEssay,
  saveTutorThread,
  toggleErrorResolved,
  type EnemScores,
  type ErrorNotebookItem,
  type OpenOmegaTutorPayload,
  type SavedEssayReview,
  type TutorChatMode,
  type TutorMessage,
  type TutorQuizQuestion,
  type TutorTabId,
} from "@/lib/omega-tutor-store";
import { TutorRichText } from "./tutor-rich-text";

type PortalLessonRef = {
  title: string;
  subject: string;
  area: string;
  href: string;
  description?: string;
};

type PageLessonContext = {
  key: string;
  isInsideLesson: boolean;
  subject: string;
  area: string;
  topic: string;
  pathname: string;
  currentPage: string;
  excerpt: string;
};

type DragPosition = {
  left: number;
  top: number;
};

const BOARDS = ["ENEM", "UFPR", "UEM", "UEL", "UNIOESTE", "FUVEST"] as const;
const DIFFICULTIES = ["Base", "Intermediária", "Avançada"] as const;

const ENEM_THEMES = [
  "Desafios da educação digital e uso consciente de IA nas escolas brasileiras",
  "Impactos das mudanças climáticas nas cidades brasileiras",
  "Caminhos para combater a desinformação científica na sociedade contemporânea",
];

const SUBJECT_SLUG_LABELS: Record<string, string> = {
  historia: "História",
  geografia: "Geografia",
  filosofia: "Filosofia",
  sociologia: "Sociologia",
  matematica: "Matemática",
  "matematica-financeira": "Matemática Financeira",
  geometria: "Geometria",
  estatistica: "Estatística",
  fisica: "Física",
  quimica: "Química",
  biologia: "Biologia",
  portugues: "Português",
  literatura: "Literatura",
  redacao: "Redação",
  artes: "Artes",
  ingles: "Inglês",
  espanhol: "Espanhol",
  "educacao-fisica": "Educação Física",
  "projeto-de-vida": "Projeto de Vida",
};

const SPECIAL_PORTAL_HUBS: PortalLessonRef[] = [
  {
    title: "Atualidades & Repertório Oficial (ENEM e Vestibulares)",
    subject: "Atualidades",
    area: "Portal",
    href: "/atualidades/",
    description:
      "Notícias recentes e verificadas de agências oficiais (Agência Brasil, IBGE, ONU, Fiocruz, Senado, Câmara, BBC e DW) organizadas por eixos de repertório, tópicos e datas.",
  },
  {
    title: "Guia Completo de Redação ENEM e Vestibulares",
    subject: "Redação",
    area: "Outros",
    href: "/outros/redacao/",
    description:
      "Estrutura dissertativa-argumentativa, 5 competências do ENEM, repertório sociocultural e proposta de intervenção.",
  },
  {
    title: "Calculadoras de Matemática Financeira",
    subject: "Matemática Financeira",
    area: "Exatas",
    href: "/exatas/matematica-financeira/",
    description:
      "8 calculadoras interativas de juros compostos, inflação, financiamento, desconto e investimentos.",
  },
  {
    title: "Central de Revisão Espaçada (Flashcards SM-2)",
    subject: "Revisão",
    area: "Portal",
    href: "/revisao/",
    description:
      "Revisão inteligente com algoritmo SM-2 para fixar conteúdos para o ENEM e vestibulares.",
  },
  {
    title: "Explorar Conceitos e Trilhas de Estudo",
    subject: "Explorar",
    area: "Portal",
    href: "/explorar/",
    description:
      "Mapa completo por disciplina, série do Ensino Médio e conceitos mais cobrados no ENEM.",
  },
  {
    title: "Painel de Progresso e Metas de Estudo",
    subject: "Progresso",
    area: "Portal",
    href: "/progresso/",
    description:
      "Acompanhamento de aulas concluídas, sequência de estudos, flashcards e metas diárias.",
  },
];

const PT_STOPWORDS = new Set([
  "a",
  "o",
  "e",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "um",
  "uma",
  "uns",
  "umas",
  "para",
  "por",
  "com",
  "sem",
  "sob",
  "sobre",
  "que",
  "qual",
  "quais",
  "como",
  "onde",
  "quando",
  "porque",
  "por",
  "mais",
  "menos",
  "muito",
  "muita",
  "ser",
  "esta",
  "este",
  "isso",
  "isto",
  "aqui",
  "voce",
  "pode",
  "me",
  "meu",
  "minha",
  "seu",
  "sua",
  "tem",
  "ter",
  "sao",
  "foi",
  "era",
  "pelo",
  "pela",
  "entre",
  "ate",
  "essa",
  "esse",
  "essas",
  "esses",
  "aula",
  "pagina",
  "site",
  "portal",
  "explica",
  "explique",
  "fala",
  "fale",
  "quero",
  "saber",
  "funciona",
]);

function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type IndexedPortalEntry = PortalLessonRef & {
  normTitle: string;
  normSubject: string;
  normArea: string;
  normDesc: string;
};

const PORTAL_SEARCH_INDEX: IndexedPortalEntry[] = [
  ...SPECIAL_PORTAL_HUBS,
  ...ALL_CATALOG_LESSONS.map((lesson) => ({
    title: lesson.title,
    subject: lesson.subjectName,
    area: lesson.areaLabel,
    href: lesson.href,
    description: lesson.description,
  })),
].map((entry) => ({
  ...entry,
  normTitle: normalizeSearchText(entry.title),
  normSubject: normalizeSearchText(entry.subject),
  normArea: normalizeSearchText(entry.area),
  normDesc: normalizeSearchText(entry.description || ""),
}));

const CROSS_SUBJECT_LINKS: Record<string, string[]> = {
  Física: ["Matemática", "Química", "Geografia", "Biologia"],
  Química: ["Física", "Biologia", "Geografia", "Matemática"],
  Biologia: ["Química", "Geografia", "Sociologia", "Física"],
  Matemática: ["Física", "Estatística", "Geometria", "Matemática Financeira"],
  Geometria: ["Matemática", "Física", "Artes"],
  Estatística: ["Matemática", "Geografia", "Sociologia"],
  História: ["Geografia", "Sociologia", "Filosofia", "Literatura"],
  Geografia: ["História", "Biologia", "Sociologia", "Física"],
  Filosofia: ["Sociologia", "História", "Literatura", "Redação"],
  Sociologia: ["História", "Filosofia", "Geografia", "Redação"],
  Português: ["Literatura", "Redação", "Inglês"],
  Literatura: ["História", "Português", "Artes", "Filosofia"],
  Redação: ["Português", "Sociologia", "Filosofia", "História"],
};

function findRelevantPortalLessons(
  query: string,
  ctx: PageLessonContext,
): PortalLessonRef[] {
  const normQuery = normalizeSearchText(query);
  const queryTokens = normQuery
    .split(" ")
    .filter((tok) => tok.length >= 3 && !PT_STOPWORDS.has(tok));

  const isEnemOrExamQuery =
    /\b(enem|vestibular|sisu|prouni|fies|tri|redacao|prova|estudar|plano|revisao|cronograma|nota|competencia)\b/.test(
      normQuery,
    );
  const asksRelation =
    /\b(relac|conect|interdisciplin|outra materia|outras materias|compara|parecido|ligado|junto)\b/.test(
      normQuery,
    );

  const ctxTokens = ctx.isInsideLesson
    ? normalizeSearchText(`${ctx.topic} ${ctx.subject}`)
        .split(" ")
        .filter((tok) => tok.length >= 4 && !PT_STOPWORDS.has(tok))
    : [];

  const currentHref = ctx.pathname.endsWith("/") ? ctx.pathname : `${ctx.pathname}/`;
  const bridgeSubjects = new Set(CROSS_SUBJECT_LINKS[ctx.subject] || []);

  const scored: Array<{ entry: IndexedPortalEntry; score: number }> = [];

  for (const entry of PORTAL_SEARCH_INDEX) {
    if (entry.href === currentHref) continue;

    let score = 0;

    if (normQuery.length >= 4 && entry.normTitle.includes(normQuery)) {
      score += 24;
    }

    for (const tok of queryTokens) {
      if (entry.normTitle.includes(tok)) score += 9;
      if (entry.normSubject.includes(tok)) score += 6;
      if (entry.normDesc.includes(tok)) score += 3.5;
      if (entry.normArea.includes(tok)) score += 2;
    }

    if (isEnemOrExamQuery) {
      if (
        entry.href === "/outros/redacao/" ||
        entry.href === "/revisao/" ||
        entry.href === "/explorar/" ||
        entry.normSubject.includes("redacao") ||
        entry.normSubject.includes("projeto de vida") ||
        entry.normTitle.includes("enem") ||
        entry.normDesc.includes("enem")
      ) {
        score += 7;
      }
    }

    if (ctx.isInsideLesson) {
      for (const tok of ctxTokens) {
        if (entry.normTitle.includes(tok) || entry.normDesc.includes(tok)) {
          score += entry.subject !== ctx.subject ? 4.5 : 2.5;
        }
      }
      if (asksRelation && bridgeSubjects.has(entry.subject)) {
        score += 3;
      }
    }

    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const picked: PortalLessonRef[] = [];
  const seenHref = new Set<string>();
  const subjectCounts = new Map<string, number>();

  for (const item of scored) {
    if (picked.length >= 8) break;
    if (seenHref.has(item.entry.href)) continue;
    const sc = subjectCounts.get(item.entry.subject) || 0;
    if (sc >= 2 && picked.length >= 4) continue;
    seenHref.add(item.entry.href);
    subjectCounts.set(item.entry.subject, sc + 1);
    picked.push({
      title: item.entry.title,
      subject: item.entry.subject,
      area: item.entry.area,
      href: item.entry.href,
      description: item.entry.description,
    });
  }

  // Ensure interdisciplinary variety if inside a lesson and fewer than 6 matches
  if (ctx.isInsideLesson && picked.length < 6) {
    for (const entry of PORTAL_SEARCH_INDEX) {
      if (picked.length >= 6) break;
      if (entry.href === currentHref || seenHref.has(entry.href)) continue;
      if (bridgeSubjects.has(entry.subject) && !subjectCounts.has(entry.subject)) {
        seenHref.add(entry.href);
        subjectCounts.set(entry.subject, 1);
        picked.push({
          title: entry.title,
          subject: entry.subject,
          area: entry.area,
          href: entry.href,
          description: entry.description,
        });
      }
    }
  }

  // Fallback core portal hubs for broad/general questions
  if (picked.length < 4) {
    for (const hub of SPECIAL_PORTAL_HUBS) {
      if (picked.length >= 5) break;
      if (seenHref.has(hub.href) || hub.href === currentHref) continue;
      seenHref.add(hub.href);
      picked.push(hub);
    }
  }

  return picked;
}

function extractLessonContext(pathname: string | null): PageLessonContext {
  const path = pathname || "/";
  const catalogLesson = getCatalogLessonByHref(path);
  const parts = path.split("/").filter(Boolean);

  let subject = catalogLesson?.subjectName || "Portal Ômega StudyS";
  if (!catalogLesson && parts.length >= 2) {
    subject =
      SUBJECT_SLUG_LABELS[parts[1]] ||
      parts[1].replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  let topic = catalogLesson?.title || "Início do Portal";
  let currentPage = "";
  let excerpt = "";

  if (typeof document !== "undefined") {
    const h1 = document.querySelector("main h1")?.textContent?.trim();
    if (h1 && !catalogLesson) {
      topic = h1.slice(0, 120);
    } else if (catalogLesson) {
      topic = catalogLesson.title;
    }

    const prevPageBtn = document.querySelector(
      'button[aria-label="Página anterior da aula"]',
    );
    const paginationText = prevPageBtn?.parentElement?.textContent || "";
    const pageMatch = paginationText.match(/(\d+)\s*\/\s*(\d+)/);
    if (pageMatch) {
      currentPage = `${pageMatch[1]}/${pageMatch[2]}`;
    }

    const article =
      document.querySelector("main article") || document.querySelector("main");
    if (article) {
      const rawText = (article.textContent || "").replace(/\s+/g, " ").trim();
      excerpt = rawText.slice(0, 2600);
    }
  }

  return {
    key: catalogLesson ? catalogLesson.href : "portal_general",
    isInsideLesson: Boolean(catalogLesson),
    subject,
    area: catalogLesson?.areaLabel || "Portal",
    topic,
    pathname: path,
    currentPage,
    excerpt,
  };
}

function EnemScoreSummary({ scores }: { scores: EnemScores }): ReactNode {
  const rows = [
    { id: "C1", label: "Norma culta", val: scores.c1 },
    { id: "C2", label: "Tema e repertório", val: scores.c2 },
    { id: "C3", label: "Argumentação", val: scores.c3 },
    { id: "C4", label: "Coesão textual", val: scores.c4 },
    { id: "C5", label: "Proposta de intervenção", val: scores.c5 },
  ];
  return (
    <div className="mb-3 rounded-xl border border-outros/45 bg-surface-2/90 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
          Nota Estimada ENEM
        </span>
        <span className="font-display text-xl font-semibold tabular-nums text-outros">
          {scores.total}
          <span className="text-xs font-normal text-text-muted"> / 1000</span>
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        {rows.map((r) => (
          <div key={r.id}>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-text-soft">
                <strong className="text-text">{r.id}</strong> · {r.label}
              </span>
              <span className="font-semibold tabular-nums text-text">{r.val}/200</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-outros"
                style={{ width: `${Math.min(100, Math.round((r.val / 200) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OmegaTutorDrawer({
  open,
  isLessonRoute,
  onClose,
  initialPayload,
  onConsumePayload,
}: {
  open: boolean;
  isLessonRoute: boolean;
  onClose: () => void;
  initialPayload: OpenOmegaTutorPayload | null;
  onConsumePayload: () => void;
}): ReactNode {
  const pathname = usePathname();
  const [animateOpen, setAnimateOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TutorTabId>("chat");
  const [chatMode, setChatMode] = useState<TutorChatMode>("socratic");
  const [pageCtx, setPageCtx] = useState<PageLessonContext>(() =>
    extractLessonContext(pathname),
  );
  const [welcomeMsg, setWelcomeMsg] = useState<string>(
    "Olá! Sou o Ômega Tutor. Tire qualquer dúvida — do básico ao avançado — sobre ENEM, vestibulares ou qualquer uma das 316 aulas do portal. Quando você estiver em uma aula, eu também analiso a página atual e conecto com outras matérias.",
  );
  const [tutorOnline, setTutorOnline] = useState<boolean>(true);

  // Draggable & resizable floating window state
  const panelRef = useRef<HTMLDivElement>(null);
  const [dragPos, setDragPos] = useState<DragPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [panelWidth, setPanelWidth] = useState<number>(400);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);

  const dragMetaRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    width: number;
    height: number;
  } | null>(null);

  const resizeMetaRef = useRef<{
    pointerId: number;
    edge: "left" | "right" | "bottom";
    startX: number;
    startY: number;
    originWidth: number;
    originHeight: number;
    originLeft: number;
    originTop: number;
    wasDragged: boolean;
  } | null>(null);

  // Chat state
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  // Quiz state
  const [board, setBoard] = useState<string>("ENEM");
  const [difficulty, setDifficulty] = useState<string>("Intermediária");
  const [customTopic, setCustomTopic] = useState<string>("");
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<TutorQuizQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [savedToErrorBook, setSavedToErrorBook] = useState(false);

  // Essay state
  const [essayTheme, setEssayTheme] = useState("");
  const [essayText, setEssayText] = useState("");
  const [essayLoading, setEssayLoading] = useState(false);
  const [essayError, setEssayError] = useState<string | null>(null);
  const [essayResultRaw, setEssayResultRaw] = useState("");
  const [savedEssays, setSavedEssays] = useState<SavedEssayReview[]>([]);

  // Error notebook state
  const [errorsList, setErrorsList] = useState<ErrorNotebookItem[]>([]);
  const [errorFilter, setErrorFilter] = useState<"pending" | "resolved">("pending");
  const [retakeChoices, setRetakeChoices] = useState<Record<string, string>>({});

  // Smooth pop-in / pop-out animation synced to `open`
  useEffect(() => {
    if (open) {
      const raf = window.requestAnimationFrame(() => setAnimateOpen(true));
      return () => window.cancelAnimationFrame(raf);
    }
    setAnimateOpen(false);
  }, [open]);

  // Keep dragged/resized panel cleanly inside viewport on window resize
  useEffect(() => {
    const onResize = () => {
      const maxAllowedW = Math.max(320, Math.min(760, window.innerWidth - 24));
      setPanelWidth((prev) => Math.min(prev, maxAllowedW));
      setPanelHeight((prev) =>
        prev === null ? null : Math.min(prev, Math.max(360, window.innerHeight - 80)),
      );
      if (!dragPos) return;
      const el = panelRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxLeft = Math.max(12, window.innerWidth - rect.width - 12);
      const maxTop = Math.max(12, window.innerHeight - rect.height - 12);
      setDragPos((prev) =>
        prev
          ? {
              left: Math.min(Math.max(12, prev.left), maxLeft),
              top: Math.min(Math.max(12, prev.top), maxTop),
            }
          : null,
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [dragPos]);

  const handleResizePointerDown = (
    edge: "left" | "right" | "bottom",
    e: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.stopPropagation();
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    resizeMetaRef.current = {
      pointerId: e.pointerId,
      edge,
      startX: e.clientX,
      startY: e.clientY,
      originWidth: rect.width,
      originHeight: rect.height,
      originLeft: rect.left,
      originTop: rect.top,
      wasDragged: dragPos !== null,
    };
    setIsResizing(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleResizePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = resizeMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;
    const minW = 340;
    const maxW = Math.max(minW, Math.min(760, window.innerWidth - 24));

    if (meta.edge === "left") {
      const rightEdge = meta.originLeft + meta.originWidth;
      const maxLeftWidth = Math.min(maxW, rightEdge - 12);
      const nextWidth = Math.round(
        Math.min(Math.max(minW, meta.originWidth - dx), maxLeftWidth),
      );
      setPanelWidth(nextWidth);
      if (meta.wasDragged) {
        const nextLeft = Math.max(12, Math.round(rightEdge - nextWidth));
        setDragPos({ left: nextLeft, top: meta.originTop });
      }
    } else if (meta.edge === "right") {
      const maxRightWidth = meta.wasDragged
        ? Math.min(maxW, window.innerWidth - meta.originLeft - 12)
        : maxW;
      const nextWidth = Math.round(
        Math.min(Math.max(minW, meta.originWidth + dx), maxRightWidth),
      );
      setPanelWidth(nextWidth);
    } else if (meta.edge === "bottom") {
      const minH = 380;
      const maxH = meta.wasDragged
        ? Math.max(minH, window.innerHeight - meta.originTop - 16)
        : Math.max(minH, window.innerHeight - (isLessonRoute ? 152 : 96));
      const nextHeight = Math.round(
        Math.min(Math.max(minH, meta.originHeight + dy), maxH),
      );
      setPanelHeight(nextHeight);
    }
  };

  const handleResizePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = resizeMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    resizeMetaRef.current = null;
    setIsResizing(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const isWideMode = panelWidth >= 500;
  const handleToggleLateralSize = () => {
    if (typeof window === "undefined") return;
    const maxW = Math.max(340, Math.min(760, window.innerWidth - 24));
    const targetW = isWideMode ? 400 : Math.min(580, maxW);
    if (dragPos && panelRef.current) {
      const rect = panelRef.current.getBoundingClientRect();
      const rightEdge = rect.left + rect.width;
      const nextLeft = Math.min(
        Math.max(12, Math.round(rightEdge - targetW)),
        Math.max(12, window.innerWidth - targetW - 12),
      );
      setDragPos({ left: nextLeft, top: dragPos.top });
    }
    setPanelWidth(targetW);
  };

  const handleDragPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      width: rect.width,
      height: rect.height,
    };
    setDragPos({ left: rect.left, top: rect.top });
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture not supported
    }
  };

  const handleDragPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;
    const maxLeft = Math.max(12, window.innerWidth - meta.width - 12);
    const maxTop = Math.max(12, window.innerHeight - meta.height - 12);
    const nextLeft = Math.min(Math.max(12, meta.originLeft + dx), maxLeft);
    const nextTop = Math.min(Math.max(12, meta.originTop + dy), maxTop);
    setDragPos({ left: Math.round(nextLeft), top: Math.round(nextTop) });
  };

  const handleDragPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Refresh page context & thread whenever widget opens or route changes
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      const ctx = extractLessonContext(pathname);
      setPageCtx(ctx);
      if (!streaming) {
        const threads = readTutorThreads();
        setMessages(threads[ctx.key]?.messages || []);
      }
      setErrorsList(readErrorNotebook());
      setSavedEssays(readSavedEssays());
    }, 40);
    return () => window.clearTimeout(timer);
  }, [open, pathname, streaming]);

  // Live-observe lesson pagination flips (e.g. 1/6 -> 2/6) while Tutor stays open
  useEffect(() => {
    if (!open || !isLessonRoute || typeof document === "undefined") return;
    const mainEl = document.querySelector("main");
    if (!mainEl) return;
    let debounceId: number | null = null;
    const observer = new MutationObserver(() => {
      if (debounceId !== null) window.clearTimeout(debounceId);
      debounceId = window.setTimeout(() => {
        const next = extractLessonContext(pathname);
        setPageCtx((prev) =>
          prev.currentPage === next.currentPage &&
          prev.topic === next.topic &&
          prev.excerpt.slice(0, 120) === next.excerpt.slice(0, 120)
            ? prev
            : next,
        );
      }, 220);
    });
    observer.observe(mainEl, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      if (debounceId !== null) window.clearTimeout(debounceId);
    };
  }, [open, isLessonRoute, pathname]);

  // Fetch public status once when opened (does not display AI model name)
  useEffect(() => {
    if (!open) return;
    let mounted = true;
    fetch("/api/tutor/status", { cache: "default" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            enabled?: boolean;
            welcomeMessage?: string;
          } | null,
        ) => {
          if (!mounted || !data) return;
          setTutorOnline(data.enabled !== false);
          if (data.welcomeMessage) setWelcomeMsg(data.welcomeMessage);
        },
      )
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [open]);

  // Auto-scroll chat while streaming
  useEffect(() => {
    if (open && activeTab === "chat") {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, activeTab, open]);

  const sendChatMessage = useCallback(
    async (
      textToSend: string,
      opts?: { mode?: TutorChatMode; quote?: string; ctxOverride?: PageLessonContext },
    ) => {
      const clean = textToSend.trim();
      if (!clean || streaming) return;

      const effectiveCtx = opts?.ctxOverride || extractLessonContext(pathname);
      setPageCtx(effectiveCtx);
      const effectiveMode = opts?.mode || chatMode;
      const relatedLessons = findRelevantPortalLessons(clean, effectiveCtx);

      const userMsg: TutorMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content: clean,
        mode: effectiveMode,
        createdAt: Date.now(),
      };
      const assistantId = `a_${Date.now() + 1}`;
      const assistantPlaceholder: TutorMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        mode: effectiveMode,
        createdAt: Date.now(),
      };

      const prevHistory = readTutorThreads()[effectiveCtx.key]?.messages || [];
      const nextHistory = [...prevHistory, userMsg];
      setMessages([...nextHistory, assistantPlaceholder]);
      setInput("");
      setChatError(null);
      setStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/tutor/chat", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            mode: effectiveMode,
            messages: nextHistory.slice(-10).map((m) => ({ role: m.role, content: m.content })),
            context: {
              isInsideLesson: effectiveCtx.isInsideLesson,
              subject: effectiveCtx.subject,
              topic: effectiveCtx.topic,
              pathname: effectiveCtx.pathname,
              currentPage: effectiveCtx.currentPage || undefined,
              excerpt: effectiveCtx.excerpt,
              quote: opts?.quote,
              relatedLessons,
            },
          }),
        });

        if (!res.ok) {
          const errObj = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(
            res.status === 404
              ? "O backend de IA roda nas Cloudflare Pages Functions em produção."
              : errObj.error || "Não foi possível obter resposta agora.",
          );
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("Stream indisponível.");

        const decoder = new TextDecoder();
        let buffer = "";
        let assembled = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const evt = JSON.parse(jsonStr) as {
                token?: string;
                error?: string;
                done?: boolean;
              };
              if (evt.error) throw new Error(evt.error);
              if (evt.token) {
                assembled += evt.token;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: assembled } : m)),
                );
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message !== "Unexpected end of JSON input") {
                if (jsonStr.includes('"error"')) throw parseErr;
              }
            }
          }
        }

        const finalAssistant: TutorMessage = {
          ...assistantPlaceholder,
          content: assembled.trim() || "Não recebi conteúdo agora. Tente novamente.",
        };
        const committed = [...nextHistory, finalAssistant];
        setMessages(committed);
        saveTutorThread({
          key: effectiveCtx.key,
          title: effectiveCtx.topic,
          subject: effectiveCtx.subject,
          updatedAt: Date.now(),
          messages: committed,
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          setMessages((prev) => {
            const kept = prev.filter((m) => m.id !== assistantId || m.content.trim().length > 0);
            saveTutorThread({
              key: effectiveCtx.key,
              title: effectiveCtx.topic,
              subject: effectiveCtx.subject,
              updatedAt: Date.now(),
              messages: kept,
            });
            return kept;
          });
        } else {
          setChatError(err instanceof Error ? err.message : "Erro ao conversar com o Ômega Tutor.");
          setMessages(nextHistory);
        }
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [chatMode, pathname, streaming],
  );

  // Consume external open payload (e.g., "Ω Explicar" from text selection highlight bar)
  useEffect(() => {
    if (!open || !initialPayload) return;
    const payload = initialPayload;
    onConsumePayload();

    if (payload.tab) setActiveTab(payload.tab);
    if (payload.mode) setChatMode(payload.mode);

    if (payload.quote && payload.autoSend) {
      const prompt = `Pode me explicar este trecho da aula?\n\n"${payload.quote}"`;
      void sendChatMessage(prompt, {
        mode: "explain_selection",
        quote: payload.quote,
        ctxOverride: extractLessonContext(pathname),
      });
    } else if (payload.prefill) {
      if (payload.autoSend) {
        void sendChatMessage(payload.prefill, {
          mode: payload.mode || "socratic",
          ctxOverride: extractLessonContext(pathname),
        });
      } else {
        setInput(payload.prefill);
      }
    }
  }, [initialPayload, onConsumePayload, open, pathname, sendChatMessage]);

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendChatMessage(input);
  };

  const handleGenerateQuiz = async () => {
    setQuizLoading(true);
    setQuizError(null);
    setQuiz(null);
    setSelectedOption(null);
    setSavedToErrorBook(false);

    const ctx = extractLessonContext(pathname);
    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "quiz",
          context: {
            isInsideLesson: ctx.isInsideLesson,
            subject: ctx.isInsideLesson ? ctx.subject : "Geral",
            topic: ctx.isInsideLesson ? ctx.topic : customTopic.trim() || "Tema clássico do ENEM",
            pathname: ctx.pathname,
            currentPage: ctx.currentPage || undefined,
            excerpt: ctx.excerpt,
          },
          quiz: {
            board,
            difficulty,
            customTopic: customTopic.trim(),
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        quiz?: TutorQuizQuestion;
        error?: string;
      };
      if (!res.ok || !data.quiz) {
        throw new Error(data.error || "Não foi possível gerar a questão agora.");
      }
      setQuiz(data.quiz);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : "Erro ao gerar questão.");
    } finally {
      setQuizLoading(false);
    }
  };

  const handleAnswerQuiz = (letter: string) => {
    if (!quiz || selectedOption) return;
    setSelectedOption(letter);
    if (letter !== quiz.correctLetter) {
      addErrorNotebookItem({
        href: pageCtx.pathname,
        subject: quiz.subject,
        topic: quiz.topic,
        board: quiz.board,
        difficulty: quiz.difficulty,
        stem: quiz.stem,
        options: quiz.options,
        correctLetter: quiz.correctLetter,
        userWrongLetter: letter,
        explanation: quiz.explanation,
        tip: quiz.tip,
      });
      setErrorsList(readErrorNotebook());
      setSavedToErrorBook(true);
    }
  };

  const handleGradeEssay = async (e: FormEvent) => {
    e.preventDefault();
    if (essayText.trim().length < 80 || essayLoading) return;
    setEssayLoading(true);
    setEssayError(null);
    setEssayResultRaw("");

    const theme = essayTheme.trim() || "Tema livre ENEM";
    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "essay",
          context: { subject: "Redação", topic: theme, pathname: pageCtx.pathname },
          essay: { theme, text: essayText },
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Não foi possível corrigir a redação agora.");
      }
      const reader = res.body?.getReader();
      if (!reader) throw new Error("Stream indisponível.");

      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const evt = JSON.parse(jsonStr) as { token?: string; error?: string };
            if (evt.error) throw new Error(evt.error);
            if (evt.token) {
              assembled += evt.token;
              setEssayResultRaw(assembled);
            }
          } catch {
            // ignore keepalive
          }
        }
      }

      const { scores, cleanMarkdown } = parseEnemScoresFromText(assembled);
      const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;
      const updated = addSavedEssay({
        theme,
        excerpt: essayText.trim().slice(0, 140),
        wordCount,
        scores,
        feedback: cleanMarkdown,
      });
      setSavedEssays(updated);
    } catch (err) {
      setEssayError(err instanceof Error ? err.message : "Erro ao corrigir redação.");
    } finally {
      setEssayLoading(false);
    }
  };

  const parsedEssay = useMemo(() => parseEnemScoresFromText(essayResultRaw), [essayResultRaw]);
  const essayWordCount = useMemo(
    () => (essayText.trim() ? essayText.trim().split(/\s+/).filter(Boolean).length : 0),
    [essayText],
  );
  const pendingErrorsCount = useMemo(
    () => errorsList.filter((e) => !e.resolved).length,
    [errorsList],
  );
  const visibleErrors = useMemo(
    () => errorsList.filter((e) => (errorFilter === "pending" ? !e.resolved : e.resolved)),
    [errorsList, errorFilter],
  );

  const starterChips: Array<{ label: string; prompt: string; mode?: TutorChatMode }> =
    pageCtx.isInsideLesson
      ? [
          {
            label: "Explicar esta página",
            prompt: `Explique de forma clara o que estamos vendo nesta página de ${pageCtx.topic}.`,
          },
          {
            label: "Conectar com outra matéria",
            prompt: `Relacione ${pageCtx.topic} (${pageCtx.subject}) com outras matérias e aulas aqui do portal.`,
            mode: "free",
          },
          {
            label: "O que mais cai no ENEM?",
            prompt: `O que mais cai no ENEM e vestibulares sobre ${pageCtx.topic}?`,
            mode: "free",
          },
          {
            label: "Testar modo Feynman",
            prompt: `Quero testar o modo Feynman sobre ${pageCtx.topic}. Pode começar!`,
            mode: "feynman",
          },
        ]
      : [
          {
            label: "Como funciona o ENEM?",
            prompt: "Como funciona o ENEM, como a nota TRI é calculada e por onde começar a estudar aqui no portal?",
            mode: "free",
          },
          {
            label: "Onde estudar Redação?",
            prompt: "Quais aulas de Redação existem no portal e como montar uma boa estrutura nota 1000?",
            mode: "free",
          },
          {
            label: "Gráfico de função 2º grau",
            prompt: "Faça um gráfico da função f(x) = x² - 4x + 3 destacando as raízes e o vértice, e explique passo a passo.",
            mode: "free",
          },
          {
            label: "Montar plano de revisão",
            prompt: "Me ajude a montar um plano rápido de revisão usando as matérias e aulas deste portal.",
          },
        ];

  const dockedClass = isLessonRoute
    ? "bottom-[128px] right-3 sm:right-4"
    : "bottom-[74px] right-3 sm:right-5";

  const defaultHeightClass = dragPos
    ? "h-[min(530px,calc(100dvh-32px))]"
    : isLessonRoute
      ? "h-[min(510px,calc(100dvh-148px))]"
      : "h-[min(545px,calc(100dvh-96px))]";

  const contextSubtitle = pageCtx.isInsideLesson
    ? `${pageCtx.subject} · ${pageCtx.topic}${pageCtx.currentPage ? ` (${pageCtx.currentPage})` : ""}`
    : `Portal completo · ${TOTAL_CATALOG_LESSONS} aulas`;

  return (
    <aside
      ref={panelRef}
      role="complementary"
      aria-label="Ômega Tutor — Assistente de Estudos"
      aria-hidden={!open}
      style={{
        width: `min(${panelWidth}px, calc(100vw - 24px))`,
        ...(panelHeight !== null ? { height: `${panelHeight}px` } : {}),
        ...(dragPos ? { left: `${dragPos.left}px`, top: `${dragPos.top}px` } : {}),
      }}
      className={`fixed z-50 rounded-2xl border border-[#FACC15]/40 bg-bg/98 shadow-[0_24px_60px_rgba(0,0,0,0.62),0_0_26px_rgba(250,204,21,0.14)] backdrop-blur-xl origin-bottom-right transition-[opacity,transform] duration-200 ease-out ${
        panelHeight === null ? defaultHeightClass : ""
      } ${dragPos ? "" : dockedClass} ${
        animateOpen && open
          ? "pointer-events-auto scale-100 translate-y-0 opacity-100"
          : "pointer-events-none scale-90 translate-y-4 opacity-0"
      } ${isDragging || isResizing ? "ring-2 ring-[#FACC15]/55 select-none" : ""}`}
    >
      {/* Left Lateral Resize Rail + Visible Expand/Shrink Control */}
      <div
        data-testid="omega-tutor-resize-left"
        onPointerDown={(e) => handleResizePointerDown("left", e)}
        onPointerMove={handleResizePointerMove}
        onPointerUp={handleResizePointerEnd}
        onPointerCancel={handleResizePointerEnd}
        title="Arraste a lateral esquerda para aumentar ou diminuir a largura"
        className="group/resize-l absolute inset-y-8 -left-2 z-30 hidden w-4 cursor-ew-resize items-center justify-center touch-none sm:flex"
      >
        <span
          aria-hidden="true"
          className="h-14 w-1 rounded-full bg-line-strong/80 transition-colors group-hover/resize-l:bg-[#FACC15]"
        />
        <button
          type="button"
          data-testid="omega-tutor-size-toggle"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleToggleLateralSize}
          aria-label={
            isWideMode
              ? "Diminuir largura da janela do Ômega Tutor"
              : "Aumentar largura da janela do Ômega Tutor"
          }
          title={isWideMode ? "Diminuir janela" : "Aumentar janela"}
          className="absolute -left-2.5 top-1/2 flex h-9 w-5 -translate-y-1/2 items-center justify-center rounded-l-lg border border-r-0 border-[#FACC15]/45 bg-deep/95 text-[#FACC15] shadow-md transition-colors hover:bg-[#FACC15] hover:text-[#080A0F] focus-visible:outline-none focus-visible:shadow-focus"
        >
          {isWideMode ? (
            <ChevronsRight size={12} aria-hidden="true" />
          ) : (
            <ChevronsLeft size={12} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Right Lateral Resize Rail (useful when dragged toward left side of screen) */}
      <div
        data-testid="omega-tutor-resize-right"
        onPointerDown={(e) => handleResizePointerDown("right", e)}
        onPointerMove={handleResizePointerMove}
        onPointerUp={handleResizePointerEnd}
        onPointerCancel={handleResizePointerEnd}
        title="Arraste a lateral direita para ajustar a largura"
        className="group/resize-r absolute inset-y-8 -right-1.5 z-30 hidden w-3 cursor-ew-resize items-center justify-center touch-none sm:flex"
      >
        <span
          aria-hidden="true"
          className="h-12 w-1 rounded-full bg-transparent transition-colors group-hover/resize-r:bg-[#FACC15]/80"
        />
      </div>

      {/* Bottom Edge Vertical Resize Rail */}
      <div
        data-testid="omega-tutor-resize-bottom"
        onPointerDown={(e) => handleResizePointerDown("bottom", e)}
        onPointerMove={handleResizePointerMove}
        onPointerUp={handleResizePointerEnd}
        onPointerCancel={handleResizePointerEnd}
        title="Arraste a borda inferior para ajustar a altura"
        className="group/resize-b absolute inset-x-10 -bottom-1.5 z-30 hidden h-3 cursor-ns-resize items-center justify-center touch-none sm:flex"
      >
        <span
          aria-hidden="true"
          className="h-1 w-12 rounded-full bg-transparent transition-colors group-hover/resize-b:bg-[#FACC15]/80"
        />
      </div>

      {/* Inner Clipped Content Wrapper */}
      <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl">
      {/* Top Drag Handle Bar ABOVE the widget header */}
      <div
        data-testid="omega-tutor-drag-bar"
        onPointerDown={handleDragPointerDown}
        onPointerMove={handleDragPointerMove}
        onPointerUp={handleDragPointerEnd}
        onPointerCancel={handleDragPointerEnd}
        onDoubleClick={() => setDragPos(null)}
        title="Arraste para mover o Ômega Tutor (duplo clique volta ao canto)"
        className="group flex h-7 shrink-0 cursor-grab items-center justify-between border-b border-line/70 bg-deep px-3 touch-none select-none active:cursor-grabbing"
      >
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-text-muted">
          <GripHorizontal size={12} aria-hidden="true" className="text-[#FACC15]/75" />
          <span>Arrastar</span>
        </span>

        <span
          aria-hidden="true"
          className="h-1 w-10 rounded-full bg-line-strong transition-colors group-hover:bg-[#FACC15]/80"
        />

        <div className="flex min-w-[52px] justify-end">
          {dragPos ? (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setDragPos(null)}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-text-muted transition-colors hover:bg-surface hover:text-text"
            >
              <RotateCcw size={10} aria-hidden="true" />
              Canto
            </button>
          ) : (
            <span className="text-[10px] text-text-muted/60">Livre</span>
          )}
        </div>
      </div>

      {/* Compact Polished Widget Header (NO AI model badge) */}
      <header className="flex shrink-0 items-center justify-between gap-2.5 border-b border-line bg-deep/95 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#FACC15]/55 bg-[#080A0F] font-display text-base font-bold text-[#FACC15] shadow-[0_0_14px_rgba(250,204,21,0.22)]">
            Ω
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm font-semibold text-text">Ômega Tutor</h2>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-text-muted">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    tutorOnline ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                {tutorOnline ? "Online" : "Pausado"}
              </span>
            </div>
            <p className="truncate text-[11px] text-text-muted" title={contextSubtitle}>
              {contextSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Minimizar Ômega Tutor"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </header>

      {/* 4 Tabs Bar */}
      <nav
        aria-label="Ferramentas do Ômega Tutor"
        className="grid shrink-0 grid-cols-4 gap-1 border-b border-line bg-surface/80 p-1"
      >
        {(
          [
            { id: "chat", label: "Tutor", icon: MessageSquareText },
            { id: "quiz", label: "Questões", icon: HelpCircle },
            { id: "essay", label: "Redação", icon: FilePenLine },
            { id: "errors", label: "Erros", icon: BookmarkX, badge: pendingErrorsCount },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex h-8 items-center justify-center gap-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                active
                  ? "border-outros/60 bg-outros/15 text-text"
                  : "border-transparent text-text-soft hover:bg-surface-2 hover:text-text"
              }`}
            >
              <Icon size={12} aria-hidden="true" className={active ? "text-outros" : ""} />
              <span>{t.label}</span>
              {"badge" in t && t.badge > 0 ? (
                <span className="rounded-full bg-danger px-1.5 py-0.2 text-[9px] font-bold tabular-nums text-white">
                  {t.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {!tutorOnline ? (
        <div className="m-3 rounded-xl border border-outros/50 bg-outros/15 p-3 text-xs text-text">
          O Ômega Tutor está temporariamente pausado pelo administrador. Tente novamente mais tarde.
        </div>
      ) : null}

      {/* TAB 1: CHAT (SOCRÁTICO / FEYNMAN / DIRETO) */}
      {activeTab === "chat" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Mode Switcher + Clear */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-line/70 bg-surface/40 px-3 py-1.5">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: "socratic", label: "Socrático", icon: Sparkles },
                  { id: "feynman", label: "Feynman", icon: Brain },
                  { id: "free", label: "Direto", icon: BookOpen },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active =
                  chatMode === m.id || (m.id === "socratic" && chatMode === "explain_selection");
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChatMode(m.id)}
                    className={`inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[10px] font-medium transition-colors ${
                      active
                        ? "border-outros/60 bg-outros/15 text-text"
                        : "border-line bg-surface text-text-soft hover:text-text"
                    }`}
                  >
                    <Icon size={10} aria-hidden="true" className={active ? "text-outros" : ""} />
                    {m.label}
                  </button>
                );
              })}
            </div>

            {messages.length > 0 ? (
              <button
                type="button"
                disabled={streaming}
                onClick={() => {
                  clearTutorThread(pageCtx.key);
                  setMessages([]);
                  setChatError(null);
                }}
                className="inline-flex h-6 items-center gap-1 rounded-full border border-line bg-surface px-2 text-[10px] text-text-muted transition-colors hover:border-danger/50 hover:text-danger disabled:opacity-40"
              >
                <RotateCcw size={10} aria-hidden="true" />
                Limpar
              </button>
            ) : null}
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-line-strong bg-surface p-3 shadow-card">
                  <p className="text-[11px] font-semibold text-outros">
                    {pageCtx.isInsideLesson
                      ? `Lendo agora: ${pageCtx.subject} · ${pageCtx.topic}`
                      : "Pronto para qualquer pergunta"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-text-soft">{welcomeMsg}</p>
                  <p className="mt-1.5 text-[10px] text-text-muted">
                    Você pode continuar navegando e lendo normalmente com este painel aberto.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {starterChips.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      disabled={!tutorOnline || streaming}
                      onClick={() => {
                        if (chip.mode) setChatMode(chip.mode);
                        void sendChatMessage(chip.prompt, { mode: chip.mode || chatMode });
                      }}
                      className="rounded-xl border border-line-strong bg-surface px-2.5 py-2 text-left text-[11px] font-medium text-text-soft transition-colors hover:border-outros/55 hover:bg-surface-2 hover:text-text disabled:opacity-45"
                    >
                      <span className="text-outros">→ </span>
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[94%] rounded-2xl px-3 py-2 ${
                      msg.role === "user"
                        ? "border border-outros/45 bg-outros/15 text-text"
                        : "border border-line-strong bg-surface text-text shadow-card"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap text-[12.5px] leading-relaxed text-text">
                        {msg.content}
                      </p>
                    ) : msg.content ? (
                      <TutorRichText content={msg.content} />
                    ) : (
                      <span className="inline-flex items-center gap-2 text-xs text-text-muted">
                        <Loader2 size={12} aria-hidden="true" className="animate-spin text-outros" />
                        Pensando na melhor resposta…
                      </span>
                    )}
                  </div>

                  {msg.role === "assistant" && msg.content && !streaming ? (
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(msg.content);
                        setCopiedId(msg.id);
                        window.setTimeout(() => setCopiedId(null), 1800);
                      }}
                      className="mt-1 inline-flex items-center gap-1 px-1 text-[10px] text-text-muted transition-colors hover:text-text"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check size={10} aria-hidden="true" className="text-naturezas" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy size={10} aria-hidden="true" />
                          Copiar
                        </>
                      )}
                    </button>
                  ) : null}
                </div>
              ))
            )}

            {chatError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-danger/55 bg-danger/15 px-3 py-2 text-xs font-medium text-danger"
              >
                <AlertCircle size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span>{chatError}</span>
              </div>
            ) : null}

            <div ref={scrollEndRef} />
          </div>

          {/* Chat Input Footer */}
          <form onSubmit={handleChatSubmit} className="shrink-0 border-t border-line bg-deep/95 p-2.5">
            <div className="flex items-end gap-2">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendChatMessage(input);
                  }
                }}
                disabled={!tutorOnline}
                placeholder={
                  chatMode === "feynman"
                    ? "Explique com suas palavras (Enter envia)..."
                    : pageCtx.isInsideLesson
                      ? "Pergunte sobre esta aula ou qualquer matéria..."
                      : "Pergunte qualquer coisa sobre ENEM ou matérias..."
                }
                aria-label="Mensagem para o Ômega Tutor"
                className="max-h-24 min-h-[40px] flex-1 resize-none rounded-xl border border-line-ui bg-surface px-3 py-2 text-[12.5px] text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none focus:shadow-focus disabled:opacity-50"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  aria-label="Parar resposta"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-danger/55 bg-danger/15 text-danger transition-colors hover:bg-danger/25"
                >
                  <Square size={14} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void sendChatMessage(input)}
                  disabled={!tutorOnline || !input.trim()}
                  aria-label="Enviar mensagem"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-outros bg-outros text-[#0B0D12] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </div>
      ) : null}

      {/* TAB 2: QUESTÕES DE BANCA */}
      {activeTab === "quiz" ? (
        <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
          <div className="rounded-xl border border-line-strong bg-surface p-3.5 shadow-card">
            <div className="flex items-center gap-2">
              <GraduationCap size={15} aria-hidden="true" className="text-outros" />
              <h3 className="text-xs font-semibold text-text">Gerador de Questões Inéditas</h3>
            </div>
            <p className="mt-1 text-[11px] text-text-muted">
              Escolha a banca e o nível. Se errar, a questão vai para o <strong className="text-text-soft">Caderno de Erros</strong>.
            </p>

            <div className="mt-2.5 flex flex-wrap gap-1">
              {BOARDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBoard(b)}
                  className={`h-6 rounded-full border px-2 text-[10px] font-semibold transition-colors ${
                    board === b
                      ? "border-outros/65 bg-outros/15 text-text"
                      : "border-line bg-surface-2 text-text-soft hover:text-text"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

            <div className="mt-2 flex flex-wrap gap-1">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`h-6 rounded-full border px-2 text-[10px] font-medium transition-colors ${
                    difficulty === d
                      ? "border-exatas/60 bg-exatas/15 text-text"
                      : "border-line bg-surface-2 text-text-soft hover:text-text"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <input
              type="text"
              maxLength={120}
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={
                pageCtx.isInsideLesson
                  ? `Tema opcional (vazio = ${pageCtx.topic})`
                  : "Digite o tema desejado (ex: Cinemática, Era Vargas...)"
              }
              aria-label="Tema específico opcional da questão"
              className="mt-2.5 h-8 w-full rounded-lg border border-line-ui bg-deep px-2.5 text-xs text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none"
            />

            <button
              type="button"
              disabled={!tutorOnline || quizLoading}
              onClick={() => void handleGenerateQuiz()}
              className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-outros bg-outros px-3 text-xs font-semibold text-[#0B0D12] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {quizLoading ? (
                <>
                  <Loader2 size={13} aria-hidden="true" className="animate-spin" />
                  Elaborando questão {board}…
                </>
              ) : (
                <>
                  <Sparkles size={13} aria-hidden="true" />
                  Gerar Questão {board}
                </>
              )}
            </button>
          </div>

          {quizError ? (
            <div className="flex items-start gap-2 rounded-xl border border-danger/55 bg-danger/15 px-3 py-2 text-xs font-medium text-danger">
              <AlertCircle size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{quizError}</span>
            </div>
          ) : null}

          {quiz ? (
            <div className="rounded-xl border border-line-strong bg-surface p-3.5 shadow-card">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="rounded-full border border-outros/45 bg-outros/15 px-2 py-0.5 font-semibold text-text">
                  {quiz.board}
                </span>
                <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-text-soft">
                  {quiz.difficulty}
                </span>
                <span className="text-text-muted">· {quiz.subject}</span>
              </div>

              <div className="mt-2.5">
                <TutorRichText content={quiz.stem} />
              </div>

              <div className="mt-3 space-y-1.5">
                {quiz.options.map((opt) => {
                  const isPicked = selectedOption === opt.letter;
                  const isCorrect = opt.letter === quiz.correctLetter;
                  let cls =
                    "border-line-strong bg-surface-2/70 text-text-soft hover:border-outros/55 hover:text-text";
                  if (selectedOption) {
                    if (isCorrect) {
                      cls = "border-naturezas bg-naturezas/15 text-text";
                    } else if (isPicked && !isCorrect) {
                      cls = "border-danger bg-danger/15 text-danger";
                    } else {
                      cls = "border-line bg-surface/50 text-text-muted opacity-70";
                    }
                  }

                  return (
                    <button
                      key={opt.letter}
                      type="button"
                      disabled={Boolean(selectedOption)}
                      onClick={() => handleAnswerQuiz(opt.letter)}
                      className={`flex w-full items-start gap-2 rounded-xl border px-2.5 py-2 text-left text-xs leading-relaxed transition-colors ${cls}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/35 font-mono text-[10px] font-bold">
                        {opt.letter}
                      </span>
                      <span className="flex-1">
                        <TutorRichText content={opt.text} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedOption ? (
                <div className="mt-3 space-y-2 border-t border-line pt-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {selectedOption === quiz.correctLetter ? (
                      <span className="inline-flex items-center gap-1.5 text-naturezas">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Correto! Gabarito: {quiz.correctLetter}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-danger">
                        <XCircle size={14} aria-hidden="true" />
                        Você marcou {selectedOption}. Gabarito: {quiz.correctLetter}
                      </span>
                    )}
                  </div>

                  {savedToErrorBook ? (
                    <p className="rounded-lg border border-outros/45 bg-outros/12 px-2.5 py-1.5 text-[11px] font-medium text-text">
                      Salva no <strong>Caderno de Erros</strong> para revisar depois.
                    </p>
                  ) : null}

                  <div className="rounded-xl border border-line bg-deep/70 p-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                      Resolução Comentada
                    </p>
                    <div className="mt-1">
                      <TutorRichText content={quiz.explanation} />
                    </div>
                    {quiz.tip ? (
                      <p className="mt-2 border-t border-line/70 pt-2 text-[11px] text-outros">
                        <strong>Dica de prova:</strong> {quiz.tip}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleGenerateQuiz()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-2.5 text-[11px] font-medium text-text transition-colors hover:bg-surface-3"
                    >
                      <RefreshCw size={11} aria-hidden="true" />
                      Nova questão
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("chat");
                        setChatMode("socratic");
                        void sendChatMessage(
                          `Errei ou tive dúvida nesta questão (${quiz.board}): "${quiz.stem.slice(0, 260)}". Pode me explicar o raciocínio passo a passo?`,
                          { mode: "socratic" },
                        );
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-outros/50 bg-outros/15 px-2.5 text-[11px] font-semibold text-text transition-colors hover:bg-outros/25"
                    >
                      <MessageSquareText size={11} aria-hidden="true" className="text-outros" />
                      Revisar no Chat
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 3: CORRETOR DE REDAÇÃO ENEM */}
      {activeTab === "essay" ? (
        <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
          <form
            onSubmit={handleGradeEssay}
            className="rounded-xl border border-line-strong bg-surface p-3.5 shadow-card"
          >
            <div className="flex items-center gap-2">
              <ClipboardCheck size={15} aria-hidden="true" className="text-outros" />
              <h3 className="text-xs font-semibold text-text">Corretor de Redação ENEM</h3>
            </div>
            <p className="mt-1 text-[11px] text-text-muted">
              Cole seu texto e receba a nota estimada <strong className="text-text-soft">0 a 1000</strong> nas 5 competências.
            </p>

            <input
              type="text"
              maxLength={180}
              value={essayTheme}
              onChange={(e) => setEssayTheme(e.target.value)}
              placeholder="Tema da redação (ou escolha abaixo)"
              aria-label="Tema da redação ENEM"
              className="mt-2.5 h-8 w-full rounded-lg border border-line-ui bg-deep px-2.5 text-xs text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none"
            />

            <div className="mt-1.5 flex flex-wrap gap-1">
              {ENEM_THEMES.map((t, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setEssayTheme(t)}
                  className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] text-text-soft transition-colors hover:border-outros/50 hover:text-text"
                >
                  Tema {i + 1}
                </button>
              ))}
            </div>

            <textarea
              rows={5}
              maxLength={7000}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Escreva ou cole aqui sua redação dissertativa-argumentativa..."
              aria-label="Texto da redação"
              className="mt-2.5 w-full rounded-xl border border-line-ui bg-deep p-2.5 text-xs leading-relaxed text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none"
            />

            <div className="mt-1.5 flex items-center justify-between text-[10px] text-text-muted">
              <span>
                {essayWordCount} palavras · ~{Math.max(1, Math.round(essayWordCount / 11))} linhas
              </span>
              <span>Mín. 80 caracteres</span>
            </div>

            <button
              type="submit"
              disabled={!tutorOnline || essayLoading || essayText.trim().length < 80}
              className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-outros bg-outros px-3 text-xs font-semibold text-[#0B0D12] transition-opacity hover:opacity-90 disabled:opacity-45"
            >
              {essayLoading ? (
                <>
                  <Loader2 size={13} aria-hidden="true" className="animate-spin" />
                  Corrigindo nas 5 competências…
                </>
              ) : (
                <>
                  <ClipboardCheck size={13} aria-hidden="true" />
                  Corrigir Redação (0–1000)
                </>
              )}
            </button>
          </form>

          {essayError ? (
            <div className="flex items-start gap-2 rounded-xl border border-danger/55 bg-danger/15 px-3 py-2 text-xs font-medium text-danger">
              <AlertCircle size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{essayError}</span>
            </div>
          ) : null}

          {essayResultRaw ? (
            <div className="rounded-xl border border-line-strong bg-surface p-3.5 shadow-card">
              {parsedEssay.scores ? <EnemScoreSummary scores={parsedEssay.scores} /> : null}
              <TutorRichText content={parsedEssay.cleanMarkdown} />
            </div>
          ) : null}

          {savedEssays.length > 0 ? (
            <div className="rounded-xl border border-line bg-surface/80 p-3">
              <p className="text-[11px] font-semibold text-text">
                Histórico ({savedEssays.length})
              </p>
              <div className="mt-2 space-y-1.5">
                {savedEssays.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2/75 px-2.5 py-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setEssayTheme(item.theme);
                        setEssayResultRaw(
                          item.scores
                            ? `<<<ENEM_SCORES:${JSON.stringify(item.scores)}>>>\n\n${item.feedback}`
                            : item.feedback,
                        );
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-[11px] font-medium text-text">{item.theme}</p>
                      <p className="text-[10px] text-text-muted">
                        {item.wordCount} palavras ·{" "}
                        {item.scores ? `Nota ${item.scores.total}/1000` : "Corrigida"}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSavedEssays(removeSavedEssay(item.id))}
                      aria-label="Remover redação do histórico"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-line text-text-muted hover:border-danger/50 hover:text-danger"
                    >
                      <Trash2 size={11} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 4: CADERNO DE ERROS */}
      {activeTab === "errors" ? (
        <div className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setErrorFilter("pending")}
              className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold transition-colors ${
                errorFilter === "pending"
                  ? "border-outros/60 bg-outros/15 text-text"
                  : "border-line bg-surface text-text-soft"
              }`}
            >
              Pendentes ({pendingErrorsCount})
            </button>
            <button
              type="button"
              onClick={() => setErrorFilter("resolved")}
              className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold transition-colors ${
                errorFilter === "resolved"
                  ? "border-naturezas/60 bg-naturezas/15 text-text"
                  : "border-line bg-surface text-text-soft"
              }`}
            >
              Dominadas ({errorsList.length - pendingErrorsCount})
            </button>
          </div>

          {visibleErrors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-strong bg-surface/60 p-5 text-center">
              <BookmarkX size={20} aria-hidden="true" className="mx-auto text-text-muted" />
              <p className="mt-2 text-xs font-semibold text-text">
                {errorFilter === "pending"
                  ? "Nenhum erro pendente por aqui!"
                  : "Nenhuma questão marcada como dominada ainda."}
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                Quando você errar uma questão na aba <strong>Questões</strong>, ela aparece automaticamente aqui para revisão ativa.
              </p>
            </div>
          ) : (
            visibleErrors.map((errItem) => {
              const picked = retakeChoices[errItem.id];
              return (
                <div
                  key={errItem.id}
                  className="rounded-xl border border-line-strong bg-surface p-3 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold text-outros">
                      {errItem.board} · {errItem.subject} ({errItem.topic})
                    </span>
                    <button
                      type="button"
                      onClick={() => setErrorsList(removeErrorNotebookItem(errItem.id))}
                      aria-label="Excluir item do caderno de erros"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-line text-text-muted hover:border-danger/50 hover:text-danger"
                    >
                      <Trash2 size={10} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-2">
                    <TutorRichText content={errItem.stem} />
                  </div>

                  <div className="mt-2 space-y-1.5">
                    {errItem.options.map((opt) => {
                      let cls = "border-line bg-surface-2/70 text-text-soft hover:border-outros/50";
                      if (picked) {
                        if (opt.letter === errItem.correctLetter) {
                          cls = "border-naturezas bg-naturezas/15 text-text";
                        } else if (picked === opt.letter) {
                          cls = "border-danger bg-danger/15 text-danger";
                        }
                      }
                      return (
                        <button
                          key={opt.letter}
                          type="button"
                          onClick={() =>
                            setRetakeChoices((prev) => ({ ...prev, [errItem.id]: opt.letter }))
                          }
                          className={`flex w-full items-start gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition-colors ${cls}`}
                        >
                          <span className="font-mono font-bold">{opt.letter})</span>
                          <span className="flex-1">
                            <TutorRichText content={opt.text} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {picked ? (
                    <div className="mt-2 rounded-xl border border-line bg-deep/70 p-2.5">
                      <TutorRichText content={errItem.explanation} />
                    </div>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setErrorsList(toggleErrorResolved(errItem.id, !errItem.resolved))
                      }
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-naturezas/45 bg-naturezas/12 px-2 text-[10px] font-semibold text-text hover:bg-naturezas/20"
                    >
                      <CheckCircle2 size={11} aria-hidden="true" className="text-naturezas" />
                      {errItem.resolved ? "Mover para pendentes" : "Marcar dominada"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("chat");
                        setChatMode("socratic");
                        void sendChatMessage(
                          `Quero revisar esta questão do meu Caderno de Erros (${errItem.board} · ${errItem.subject}): "${errItem.stem.slice(0, 260)}". Antes eu marquei ${errItem.userWrongLetter}, mas o gabarito é ${errItem.correctLetter}. Como não errar mais isso?`,
                          { mode: "socratic" },
                        );
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-outros/45 bg-outros/12 px-2 text-[10px] font-semibold text-text hover:bg-outros/20"
                    >
                      <MessageSquareText size={11} aria-hidden="true" className="text-outros" />
                      Revisar com Ω Tutor
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : null}
      </div>
    </aside>
  );
}
