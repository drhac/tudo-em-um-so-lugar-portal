"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  BookmarkX,
  Brain,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FilePenLine,
  GraduationCap,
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

type PageLessonContext = {
  key: string;
  subject: string;
  topic: string;
  pathname: string;
  excerpt: string;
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

function extractLessonContext(pathname: string | null): PageLessonContext {
  const path = pathname || "/";
  const parts = path.split("/").filter(Boolean);
  let subject = "Geral";
  if (parts.length >= 2) {
    subject =
      SUBJECT_SLUG_LABELS[parts[1]] ||
      parts[1].replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  let topic = "Painel de Estudos";
  let excerpt = "";

  if (typeof document !== "undefined") {
    const h1 = document.querySelector("main h1")?.textContent?.trim();
    if (h1) topic = h1.slice(0, 120);

    const article =
      document.querySelector("main article") || document.querySelector("main");
    if (article) {
      const rawText = (article.textContent || "").replace(/\s+/g, " ").trim();
      excerpt = rawText.slice(0, 1650);
    }
  }

  return {
    key: path === "/" ? "home" : path,
    subject,
    topic,
    pathname: path,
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
    <div className="mb-3 rounded-xl border border-outros/45 bg-surface-2/90 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Nota Estimada ENEM
        </span>
        <span className="font-display text-2xl font-semibold tabular-nums text-outros">
          {scores.total}
          <span className="text-xs font-normal text-text-muted"> / 1000</span>
        </span>
      </div>
      <div className="mt-3 space-y-2">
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
  onClose,
  initialPayload,
  onConsumePayload,
}: {
  open: boolean;
  onClose: () => void;
  initialPayload: OpenOmegaTutorPayload | null;
  onConsumePayload: () => void;
}): ReactNode {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<TutorTabId>("chat");
  const [chatMode, setChatMode] = useState<TutorChatMode>("socratic");
  const [pageCtx, setPageCtx] = useState<PageLessonContext>(() => extractLessonContext(pathname));
  const [welcomeMsg, setWelcomeMsg] = useState<string>(
    "Olá! Sou o Ômega Tutor. Já estou acompanhando esta página — tire dúvidas passo a passo, teste o modo Feynman, gere questões da sua banca ou corrija sua redação ENEM.",
  );
  const [tutorOnline, setTutorOnline] = useState<boolean>(true);
  const [modelLabel, setModelLabel] = useState<string>("Nemotron 120B");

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

  // Refresh page context whenever drawer opens or route changes
  useEffect(() => {
    if (!open) return;
    const ctx = extractLessonContext(pathname);
    setPageCtx(ctx);
    const threads = readTutorThreads();
    setMessages(threads[ctx.key]?.messages || []);
    setErrorsList(readErrorNotebook());
    setSavedEssays(readSavedEssays());
  }, [open, pathname]);

  // Fetch public status once when opened
  useEffect(() => {
    if (!open) return;
    let mounted = true;
    fetch("/api/tutor/status", { cache: "default" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            enabled?: boolean;
            modelLabel?: string;
            welcomeMessage?: string;
          } | null,
        ) => {
          if (!mounted || !data) return;
          setTutorOnline(data.enabled !== false);
          if (data.modelLabel) setModelLabel(data.modelLabel);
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
    if (activeTab === "chat") {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, activeTab]);

  // Escape key closes drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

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
              subject: effectiveCtx.subject,
              topic: effectiveCtx.topic,
              pathname: effectiveCtx.pathname,
              excerpt: effectiveCtx.excerpt,
              quote: opts?.quote,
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
          content: assembled.trim() || "Não recebi conteúdo do modelo. Tente novamente.",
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
            subject: ctx.subject,
            topic: ctx.topic,
            pathname: ctx.pathname,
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

  if (!open) return null;

  const starterChips = [
    { label: "Explicar do zero", prompt: `Me explique ${pageCtx.topic} do zero, com linguagem bem simples.` },
    { label: "Resumo em 5 pontos", prompt: `Faça um resumo em 5 pontos essenciais sobre ${pageCtx.topic} focado em provas.` },
    { label: "O que mais cai no ENEM?", prompt: `O que mais cai no ENEM e vestibulares sobre ${pageCtx.topic}?` },
    { label: "Testar modo Feynman", prompt: `Quero testar o modo Feynman sobre ${pageCtx.topic}. Pode começar!`, mode: "feynman" as TutorChatMode },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Ômega Tutor — Assistente de Estudos"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[540px] flex-col border-l border-line-strong bg-bg shadow-lift">
        {/* Top Drawer Header */}
        <header className="flex items-center justify-between gap-3 border-b border-line bg-deep/95 px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FACC15]/55 bg-[#080A0F] font-display text-lg font-bold text-[#FACC15] shadow-[0_0_16px_rgba(250,204,21,0.25)]">
              Ω
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-semibold text-text">Ômega Tutor</h2>
                <span className="rounded-full border border-outros/45 bg-outros/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-text">
                  {modelLabel}
                </span>
              </div>
              <p className="truncate text-[11px] text-text-muted">
                Contexto: <strong className="font-medium text-text-soft">{pageCtx.subject}</strong> · {pageCtx.topic}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Ômega Tutor"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        {/* 4 Tabs Bar */}
        <nav
          aria-label="Ferramentas do Ômega Tutor"
          className="grid grid-cols-4 gap-1 border-b border-line bg-surface/80 p-1.5"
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
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  active
                    ? "border-outros/60 bg-outros/15 text-text"
                    : "border-transparent text-text-soft hover:bg-surface-2 hover:text-text"
                }`}
              >
                <Icon size={13} aria-hidden="true" className={active ? "text-outros" : ""} />
                <span>{t.label}</span>
                {"badge" in t && t.badge > 0 ? (
                  <span className="rounded-full bg-danger px-1.5 py-0.2 text-[10px] font-bold tabular-nums text-white">
                    {t.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {!tutorOnline ? (
          <div className="m-4 rounded-xl border border-outros/50 bg-outros/15 p-3.5 text-xs text-text">
            O Ômega Tutor está temporariamente pausado pelo administrador. Tente novamente mais tarde.
          </div>
        ) : null}

        {/* TAB 1: CHAT (SOCRÁTICO / FEYNMAN / LIVRE) */}
        {activeTab === "chat" ? (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Mode Switcher + Clear */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-surface/40 px-4 py-2">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "socratic", label: "Socrático", icon: Sparkles },
                    { id: "feynman", label: "Feynman", icon: Brain },
                    { id: "free", label: "Direto", icon: BookOpen },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = chatMode === m.id || (m.id === "socratic" && chatMode === "explain_selection");
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setChatMode(m.id)}
                      className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                        active
                          ? "border-outros/60 bg-outros/15 text-text"
                          : "border-line bg-surface text-text-soft hover:text-text"
                      }`}
                    >
                      <Icon size={11} aria-hidden="true" className={active ? "text-outros" : ""} />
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
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-surface px-2.5 text-[11px] text-text-muted transition-colors hover:border-danger/50 hover:text-danger disabled:opacity-40"
                >
                  <RotateCcw size={11} aria-hidden="true" />
                  Limpar
                </button>
              ) : null}
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card">
                    <p className="text-xs font-semibold text-outros">Assistente ciente da aula atual</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-text-soft">{welcomeMsg}</p>
                    <p className="mt-2 text-[11px] text-text-muted">
                      Dica: selecione qualquer frase dentro de uma aula e clique em <strong className="text-text">Ω Explicar</strong> para tirar dúvida na hora.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {starterChips.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        disabled={!tutorOnline || streaming}
                        onClick={() => {
                          if (chip.mode) setChatMode(chip.mode);
                          void sendChatMessage(chip.prompt, { mode: chip.mode || chatMode });
                        }}
                        className="rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-left text-xs font-medium text-text-soft transition-colors hover:border-outros/55 hover:bg-surface-2 hover:text-text disabled:opacity-45"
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
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 ${
                        msg.role === "user"
                          ? "border border-outros/45 bg-outros/15 text-text"
                          : "border border-line-strong bg-surface text-text shadow-card"
                      }`}
                    >
                      {msg.role === "user" ? (
                        <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-text">
                          {msg.content}
                        </p>
                      ) : msg.content ? (
                        <TutorRichText content={msg.content} />
                      ) : (
                        <span className="inline-flex items-center gap-2 text-xs text-text-muted">
                          <Loader2 size={13} aria-hidden="true" className="animate-spin text-outros" />
                          Pensando na melhor explicação…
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
                            <Check size={11} aria-hidden="true" className="text-naturezas" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy size={11} aria-hidden="true" />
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
                  className="flex items-start gap-2 rounded-xl border border-danger/55 bg-danger/15 px-3.5 py-2.5 text-xs font-medium text-danger"
                >
                  <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                  <span>{chatError}</span>
                </div>
              ) : null}

              <div ref={scrollEndRef} />
            </div>

            {/* Chat Input Footer */}
            <form
              onSubmit={handleChatSubmit}
              className="border-t border-line bg-deep/95 p-3"
            >
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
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
                      ? "Explique o conceito com suas próprias palavras (Enter envia)..."
                      : "Digite sua dúvida sobre esta aula (Enter envia)..."
                  }
                  aria-label="Mensagem para o Ômega Tutor"
                  className="max-h-28 min-h-[44px] flex-1 resize-none rounded-xl border border-line-ui bg-surface px-3 py-2.5 text-[13px] text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none focus:shadow-focus disabled:opacity-50"
                />
                {streaming ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    aria-label="Parar resposta"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-danger/55 bg-danger/15 text-danger transition-colors hover:bg-danger/25"
                  >
                    <Square size={15} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void sendChatMessage(input)}
                    disabled={!tutorOnline || !input.trim()}
                    aria-label="Enviar mensagem"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-outros bg-outros text-[#0B0D12] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
            </form>
          </div>
        ) : null}

        {/* TAB 2: QUESTÕES DE BANCA */}
        {activeTab === "quiz" ? (
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            <div className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card">
              <div className="flex items-center gap-2">
                <GraduationCap size={16} aria-hidden="true" className="text-outros" />
                <h3 className="text-sm font-semibold text-text">Gerador de Questões Inéditas</h3>
              </div>
              <p className="mt-1 text-xs text-text-muted">
                Escolha a banca e o nível. Se você errar, a questão vai direto para o seu <strong className="text-text-soft">Caderno de Erros</strong>.
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {BOARDS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBoard(b)}
                    className={`h-7 rounded-full border px-2.5 text-[11px] font-semibold transition-colors ${
                      board === b
                        ? "border-outros/65 bg-outros/15 text-text"
                        : "border-line bg-surface-2 text-text-soft hover:text-text"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`h-7 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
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
                placeholder={`Tema opcional (vazio = ${pageCtx.topic})`}
                aria-label="Tema específico opcional da questão"
                className="mt-3 h-9 w-full rounded-lg border border-line-ui bg-deep px-3 text-xs text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none"
              />

              <button
                type="button"
                disabled={!tutorOnline || quizLoading}
                onClick={() => void handleGenerateQuiz()}
                className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-outros bg-outros px-4 text-xs font-semibold text-[#0B0D12] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {quizLoading ? (
                  <>
                    <Loader2 size={14} aria-hidden="true" className="animate-spin" />
                    Elaborando questão {board}…
                  </>
                ) : (
                  <>
                    <Sparkles size={14} aria-hidden="true" />
                    Gerar Questão {board}
                  </>
                )}
              </button>
            </div>

            {quizError ? (
              <div className="flex items-start gap-2 rounded-xl border border-danger/55 bg-danger/15 px-3.5 py-2.5 text-xs font-medium text-danger">
                <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span>{quizError}</span>
              </div>
            ) : null}

            {quiz ? (
              <div className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="rounded-full border border-outros/45 bg-outros/15 px-2 py-0.5 font-semibold text-text">
                    {quiz.board}
                  </span>
                  <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-text-soft">
                    {quiz.difficulty}
                  </span>
                  <span className="text-text-muted">· {quiz.subject}</span>
                </div>

                <div className="mt-3">
                  <TutorRichText content={quiz.stem} />
                </div>

                <div className="mt-3.5 space-y-2">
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
                        className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs leading-relaxed transition-colors ${cls}`}
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/35 font-mono text-[11px] font-bold">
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
                  <div className="mt-4 space-y-2.5 border-t border-line pt-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {selectedOption === quiz.correctLetter ? (
                        <span className="inline-flex items-center gap-1.5 text-naturezas">
                          <CheckCircle2 size={15} aria-hidden="true" />
                          Resposta correta! Gabarito: {quiz.correctLetter}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-danger">
                          <XCircle size={15} aria-hidden="true" />
                          Você marcou {selectedOption}. Gabarito correto: {quiz.correctLetter}
                        </span>
                      )}
                    </div>

                    {savedToErrorBook ? (
                      <p className="rounded-lg border border-outros/45 bg-outros/12 px-2.5 py-1.5 text-[11px] font-medium text-text">
                        Salva automaticamente no seu <strong>Caderno de Erros</strong> para você refazer depois.
                      </p>
                    ) : null}

                    <div className="rounded-xl border border-line bg-deep/70 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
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
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text transition-colors hover:bg-surface-3"
                      >
                        <RefreshCw size={12} aria-hidden="true" />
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
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-outros/50 bg-outros/15 px-3 text-xs font-semibold text-text transition-colors hover:bg-outros/25"
                      >
                        <MessageSquareText size={12} aria-hidden="true" className="text-outros" />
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
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            <form
              onSubmit={handleGradeEssay}
              className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card"
            >
              <div className="flex items-center gap-2">
                <ClipboardCheck size={16} aria-hidden="true" className="text-outros" />
                <h3 className="text-sm font-semibold text-text">Corretor de Redação ENEM (5 Competências)</h3>
              </div>
              <p className="mt-1 text-xs text-text-muted">
                Cole sua redação e receba a nota estimada de <strong className="text-text-soft">0 a 1000</strong> com feedback detalhado por competência.
              </p>

              <input
                type="text"
                maxLength={180}
                value={essayTheme}
                onChange={(e) => setEssayTheme(e.target.value)}
                placeholder="Tema da redação (ou escolha uma sugestão abaixo)"
                aria-label="Tema da redação ENEM"
                className="mt-3 h-9 w-full rounded-lg border border-line-ui bg-deep px-3 text-xs text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none"
              />

              <div className="mt-2 flex flex-wrap gap-1.5">
                {ENEM_THEMES.map((t, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setEssayTheme(t)}
                    className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10px] text-text-soft transition-colors hover:border-outros/50 hover:text-text"
                  >
                    Tema {i + 1}
                  </button>
                ))}
              </div>

              <textarea
                rows={7}
                maxLength={7000}
                value={essayText}
                onChange={(e) => setEssayText(e.target.value)}
                placeholder="Escreva ou cole aqui o seu texto dissertativo-argumentativo..."
                aria-label="Texto da redação"
                className="mt-3 w-full rounded-xl border border-line-ui bg-deep p-3 text-xs leading-relaxed text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none"
              />

              <div className="mt-2 flex items-center justify-between text-[11px] text-text-muted">
                <span>
                  {essayWordCount} palavras · ~{Math.max(1, Math.round(essayWordCount / 11))} linhas
                </span>
                <span>Mín. 80 caracteres</span>
              </div>

              <button
                type="submit"
                disabled={!tutorOnline || essayLoading || essayText.trim().length < 80}
                className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-outros bg-outros px-4 text-xs font-semibold text-[#0B0D12] transition-opacity hover:opacity-90 disabled:opacity-45"
              >
                {essayLoading ? (
                  <>
                    <Loader2 size={14} aria-hidden="true" className="animate-spin" />
                    Corrigindo nas 5 competências…
                  </>
                ) : (
                  <>
                    <ClipboardCheck size={14} aria-hidden="true" />
                    Corrigir Redação (0–1000)
                  </>
                )}
              </button>
            </form>

            {essayError ? (
              <div className="flex items-start gap-2 rounded-xl border border-danger/55 bg-danger/15 px-3.5 py-2.5 text-xs font-medium text-danger">
                <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                <span>{essayError}</span>
              </div>
            ) : null}

            {essayResultRaw ? (
              <div className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card">
                {parsedEssay.scores ? <EnemScoreSummary scores={parsedEssay.scores} /> : null}
                <TutorRichText content={parsedEssay.cleanMarkdown} />
              </div>
            ) : null}

            {savedEssays.length > 0 ? (
              <div className="rounded-2xl border border-line bg-surface/80 p-4">
                <p className="text-xs font-semibold text-text">
                  Histórico de Redações ({savedEssays.length})
                </p>
                <div className="mt-2.5 space-y-2">
                  {savedEssays.slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/75 px-3 py-2"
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
                        <p className="truncate text-xs font-medium text-text">{item.theme}</p>
                        <p className="text-[10px] text-text-muted">
                          {item.wordCount} palavras ·{" "}
                          {item.scores ? `Nota ${item.scores.total}/1000` : "Corrigida"}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSavedEssays(removeSavedEssay(item.id))}
                        aria-label="Remover redação do histórico"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line text-text-muted hover:border-danger/50 hover:text-danger"
                      >
                        <Trash2 size={12} aria-hidden="true" />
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
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setErrorFilter("pending")}
                  className={`h-8 rounded-full border px-3 text-xs font-semibold transition-colors ${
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
                  className={`h-8 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    errorFilter === "resolved"
                      ? "border-naturezas/60 bg-naturezas/15 text-text"
                      : "border-line bg-surface text-text-soft"
                  }`}
                >
                  Dominadas ({errorsList.length - pendingErrorsCount})
                </button>
              </div>
            </div>

            {visibleErrors.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line-strong bg-surface/60 p-6 text-center">
                <BookmarkX size={22} aria-hidden="true" className="mx-auto text-text-muted" />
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
                    className="rounded-2xl border border-line-strong bg-surface p-4 shadow-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-outros">
                        {errItem.board} · {errItem.subject} ({errItem.topic})
                      </span>
                      <button
                        type="button"
                        onClick={() => setErrorsList(removeErrorNotebookItem(errItem.id))}
                        aria-label="Excluir item do caderno de erros"
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-line text-text-muted hover:border-danger/50 hover:text-danger"
                      >
                        <Trash2 size={11} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2">
                      <TutorRichText content={errItem.stem} />
                    </div>

                    <div className="mt-2.5 space-y-1.5">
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
                            className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${cls}`}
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
                      <div className="mt-2.5 rounded-xl border border-line bg-deep/70 p-2.5">
                        <TutorRichText content={errItem.explanation} />
                      </div>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setErrorsList(toggleErrorResolved(errItem.id, !errItem.resolved))
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-naturezas/45 bg-naturezas/12 px-2.5 text-[11px] font-semibold text-text hover:bg-naturezas/20"
                      >
                        <CheckCircle2 size={12} aria-hidden="true" className="text-naturezas" />
                        {errItem.resolved ? "Mover para pendentes" : "Marcar como dominada"}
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
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-outros/45 bg-outros/12 px-2.5 text-[11px] font-semibold text-text hover:bg-outros/20"
                      >
                        <MessageSquareText size={12} aria-hidden="true" className="text-outros" />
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
    </div>
  );
}
