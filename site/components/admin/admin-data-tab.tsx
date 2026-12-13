"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Bot,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  Eye,
  Newspaper,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Save,
  StickyNote,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  downloadTextFile,
  formatBrtFromIso,
  type AdminNewsCuratorConfig,
  type AdminNewsCuratorPayload,
  type AdminNote,
  type AdminTutorConfig,
  type AdminTutorPayload,
  type SiteAnnouncement,
} from "./admin-types";

type StorageSlotDef = {
  key: string;
  label: string;
  description: string;
  storage: "local" | "session";
};

const PORTAL_STORAGE_SLOTS: readonly StorageSlotDef[] = [
  {
    key: "tudo-em-um:completed-topics:v1",
    label: "Aulas concluídas",
    description: "Lista de aulas marcadas como finalizadas",
    storage: "local",
  },
  {
    key: "tudo-em-um:page-progress:v1",
    label: "Progresso por página",
    description: "Última página lida em cada aula",
    storage: "local",
  },
  {
    key: "tudo-em-um:xp-state:v1",
    label: "XP e meta diária",
    description: "Pontos de experiência, checkpoints e metas",
    storage: "local",
  },
  {
    key: "tudo-em-um:study-streak:v1",
    label: "Sequência de estudos",
    description: "Contador de dias seguidos ativos",
    storage: "local",
  },
  {
    key: "tudo-em-um:achievements:v1",
    label: "Conquistas desbloqueadas",
    description: "Medalhas do portal",
    storage: "local",
  },
  {
    key: "tudo_em_um_flashcards_sm2_v1",
    label: "Flashcards SM-2",
    description: "Agendamento de revisão espaçada",
    storage: "local",
  },
  {
    key: "tudo-em-um:highlights:v1",
    label: "Grifos do leitor",
    description: "Trechos destacados nas aulas",
    storage: "local",
  },
  {
    key: "tudo-em-um:reading-prefs:v1",
    label: "Conforto editorial",
    description: "Tema de leitura, fonte e modo foco",
    storage: "local",
  },
  {
    key: "tudo-em-um:preferred-tts-voice-uri:v2",
    label: "Voz do narrador",
    description: "Preferência de voz para leitura em áudio",
    storage: "local",
  },
  {
    key: "tudo-em-um:omega-tutor-chats:v1",
    label: "Conversas do Ômega Tutor",
    description: "Histórico de chats por aula com a IA",
    storage: "local",
  },
  {
    key: "tudo-em-um:omega-error-notebook:v1",
    label: "Caderno de Erros (IA)",
    description: "Questões erradas salvas para revisão ativa",
    storage: "local",
  },
  {
    key: "tudo-em-um:omega-essays:v1",
    label: "Redações ENEM corrigidas",
    description: "Histórico de notas nas 5 competências",
    storage: "local",
  },
  {
    key: "introSeen",
    label: "Flag da animação de intro",
    description: "Controla a exibição do livro 3D nesta sessão",
    storage: "session",
  },
];

type SlotSnapshot = StorageSlotDef & {
  raw: string | null;
  bytes: number;
  summary: string;
};

function summarizeRaw(raw: string | null): string {
  if (raw === null) return "Vazio";
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return `${parsed.length} item(ns)`;
    if (parsed && typeof parsed === "object") {
      const keys = Object.keys(parsed);
      return `${keys.length} campo(s)`;
    }
    return String(parsed).slice(0, 32);
  } catch {
    return raw.slice(0, 32);
  }
}

function readStorageSnapshots(): SlotSnapshot[] {
  if (typeof window === "undefined") return [];
  return PORTAL_STORAGE_SLOTS.map((slot) => {
    try {
      const store = slot.storage === "local" ? window.localStorage : window.sessionStorage;
      const raw = store.getItem(slot.key);
      const bytes = raw ? new Blob([raw]).size : 0;
      return { ...slot, raw, bytes, summary: summarizeRaw(raw) };
    } catch {
      return { ...slot, raw: null, bytes: 0, summary: "Indisponível" };
    }
  });
}

const NOTE_CATS = [
  { id: "geral", label: "Geral", cls: "border-line-ui bg-surface-2 text-text-soft" },
  { id: "conteudo", label: "Conteúdo", cls: "border-naturezas/40 bg-naturezas/12 text-[#A7F3D0]" },
  { id: "tecnico", label: "Técnico", cls: "border-exatas/40 bg-exatas/12 text-[#BAE6FD]" },
  { id: "urgente", label: "Urgente", cls: "border-outros/45 bg-outros/15 text-[#FDE68A]" },
] as const;

export function AdminDataTab({
  announcement,
  notes,
  tutorData,
  newsCuratorData,
  onSaveAnnouncement,
  onSaveTutorConfig,
  onSaveNewsCuratorConfig,
  onCreateNote,
  onTogglePinNote,
  onDeleteNote,
}: {
  announcement: SiteAnnouncement;
  notes: AdminNote[];
  tutorData: AdminTutorPayload | null;
  newsCuratorData: AdminNewsCuratorPayload | null;
  onSaveAnnouncement: (next: SiteAnnouncement) => Promise<void>;
  onSaveTutorConfig: (next: AdminTutorConfig) => Promise<void>;
  onSaveNewsCuratorConfig: (next: AdminNewsCuratorConfig) => Promise<void>;
  onCreateNote: (input: { title: string; body: string; category: string; pinned: boolean }) => Promise<void>;
  onTogglePinNote: (id: number, pinned: boolean) => Promise<void>;
  onDeleteNote: (id: number) => Promise<void>;
}): ReactNode {
  const [slots, setSlots] = useState<SlotSnapshot[]>([]);
  const [inspectSlot, setInspectSlot] = useState<SlotSnapshot | null>(null);
  const [confirmClearKey, setConfirmClearKey] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Announcement form state
  const [formAnn, setFormAnn] = useState<SiteAnnouncement>(announcement);
  const [savingAnn, setSavingAnn] = useState(false);

  // Ômega Tutor form state
  const [formTutor, setFormTutor] = useState<AdminTutorConfig>(
    tutorData?.config || {
      enabled: true,
      maxRequestsPerHour: 25,
      welcomeMessage:
        "Olá! Sou o Ômega Tutor. Já estou acompanhando a página em que você está — pergunte qualquer dúvida, teste o modo Feynman, gere questões da sua banca ou corrija sua redação ENEM.",
    },
  );
  const [savingTutor, setSavingTutor] = useState(false);

  // News Curator AI form state
  const [formNewsCurator, setFormNewsCurator] = useState<AdminNewsCuratorConfig>(
    newsCuratorData?.config || {
      enabled: true,
      intervalMinutes: 30,
      maxCandidatesPerCycle: 18,
    },
  );
  const [savingNewsCurator, setSavingNewsCurator] = useState(false);

  // New note form state
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteCategory, setNoteCategory] = useState<string>("geral");
  const [notePinned, setNotePinned] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  const refreshSlots = useCallback(() => {
    setSlots(readStorageSnapshots());
  }, []);

  useEffect(() => {
    refreshSlots();
  }, [refreshSlots]);

  useEffect(() => {
    setFormAnn(announcement);
  }, [announcement]);

  useEffect(() => {
    if (tutorData?.config) setFormTutor(tutorData.config);
  }, [tutorData]);

  useEffect(() => {
    if (newsCuratorData?.config) setFormNewsCurator(newsCuratorData.config);
  }, [newsCuratorData]);

  const showMsg = (kind: "ok" | "err", text: string) => {
    setFeedback({ kind, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const clearOneSlot = (slot: SlotSnapshot) => {
    try {
      const store = slot.storage === "local" ? window.localStorage : window.sessionStorage;
      store.removeItem(slot.key);
      setConfirmClearKey(null);
      if (inspectSlot?.key === slot.key) setInspectSlot(null);
      refreshSlots();
      showMsg("ok", `Chave "${slot.label}" limpa com sucesso.`);
    } catch {
      showMsg("err", "Não foi possível limpar o armazenamento deste navegador.");
    }
  };

  const clearAllLocal = () => {
    try {
      for (const slot of PORTAL_STORAGE_SLOTS) {
        const store = slot.storage === "local" ? window.localStorage : window.sessionStorage;
        store.removeItem(slot.key);
      }
      setConfirmResetAll(false);
      setInspectSlot(null);
      refreshSlots();
      showMsg("ok", "Todos os dados locais do portal neste navegador foram zerados.");
    } catch {
      showMsg("err", "Falha ao zerar dados locais.");
    }
  };

  const handleExportFullBackup = async () => {
    try {
      const localData: Record<string, string> = {};
      for (const slot of PORTAL_STORAGE_SLOTS) {
        if (slot.storage !== "local") continue;
        const val = window.localStorage.getItem(slot.key);
        if (val !== null) localData[slot.key] = val;
      }

      let cloudBackup: unknown = null;
      const res = await fetch("/api/admin/export-cloud", { credentials: "same-origin" });
      if (res.ok) {
        cloudBackup = await res.json();
      }

      const payload = {
        schema: "tudo-em-um-admin-backup:v1",
        exportedAt: new Date().toISOString(),
        localData,
        cloudBackup,
      };
      const stamp = new Date().toISOString().slice(0, 10);
      downloadTextFile(`backup-portal-admin-${stamp}.json`, JSON.stringify(payload, null, 2));
      showMsg("ok", "Backup completo (Local + Nuvem D1) exportado com sucesso.");
    } catch {
      showMsg("err", "Erro ao gerar arquivo de backup.");
    }
  };

  const handleImportBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { localData?: Record<string, unknown> };
      if (!parsed || typeof parsed !== "object" || !parsed.localData || typeof parsed.localData !== "object") {
        showMsg("err", "Arquivo de backup inválido (campo localData ausente).");
        return;
      }
      const allowedKeys = new Set(
        PORTAL_STORAGE_SLOTS.filter((s) => s.storage === "local").map((s) => s.key),
      );
      let restored = 0;
      for (const [k, v] of Object.entries(parsed.localData)) {
        if (allowedKeys.has(k) && typeof v === "string") {
          window.localStorage.setItem(k, v);
          restored += 1;
        }
      }
      refreshSlots();
      showMsg("ok", `${restored} bloco(s) de dados locais restaurados com sucesso.`);
    } catch {
      showMsg("err", "Não foi possível ler o arquivo JSON selecionado.");
    }
  };

  const handleAnnouncementSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAnn(true);
    try {
      await onSaveAnnouncement(formAnn);
      showMsg("ok", "Configuração da faixa global salva no Cloudflare D1.");
    } catch (err) {
      showMsg("err", err instanceof Error ? err.message : "Erro ao salvar faixa global.");
    } finally {
      setSavingAnn(false);
    }
  };

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    setSavingNote(true);
    try {
      await onCreateNote({
        title: noteTitle.trim(),
        body: noteBody.trim(),
        category: noteCategory,
        pinned: notePinned,
      });
      setNoteTitle("");
      setNoteBody("");
      setNotePinned(false);
      showMsg("ok", "Nota operacional salva no Cloudflare D1.");
    } catch (err) {
      showMsg("err", err instanceof Error ? err.message : "Erro ao criar nota.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleTutorSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingTutor(true);
    try {
      await onSaveTutorConfig(formTutor);
      showMsg("ok", "Configuração do Ômega Tutor atualizada em tempo real no Cloudflare D1.");
    } catch (err) {
      showMsg("err", err instanceof Error ? err.message : "Erro ao salvar configuração do Ômega Tutor.");
    } finally {
      setSavingTutor(false);
    }
  };

  const totalLocalBytes = slots.reduce((sum, s) => sum + s.bytes, 0);

  const handleNewsCuratorSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingNewsCurator(true);
    try {
      await onSaveNewsCuratorConfig(formNewsCurator);
      showMsg("ok", "Configuração da IA de Atualidades salva no Cloudflare D1.");
    } catch (err) {
      showMsg("err", err instanceof Error ? err.message : "Erro ao salvar configuração da IA de Atualidades.");
    } finally {
      setSavingNewsCurator(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.kind === "ok"
              ? "border-naturezas/50 bg-naturezas/15 text-text"
              : "border-danger/55 bg-danger/15 text-danger"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.kind === "ok" ? (
              <CheckCircle2 size={14} aria-hidden="true" />
            ) : (
              <AlertTriangle size={14} aria-hidden="true" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Fechar aviso"
            className="opacity-70 hover:opacity-100"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Ômega Tutor AI Control Card (D1) */}
      <section
        aria-labelledby="admin-tutor-heading"
        className="rounded-2xl border border-outros/45 bg-surface p-5 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FACC15]/55 bg-[#080A0F] font-display text-sm font-bold text-[#FACC15]">
              Ω
            </span>
            <div>
              <h2 id="admin-tutor-heading" className="text-sm font-semibold text-text">
                Controle do Ômega Tutor (IA)
              </h2>
              <p className="text-[11px] text-text-muted">
                Modelo ativo:{" "}
                <span className="font-mono text-text-soft">
                  {tutorData?.model || "nvidia/nemotron-3.5-super-vl-120b-a12b"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                tutorData?.apiKeyConfigured
                  ? "border-naturezas/45 bg-naturezas/15 text-text"
                  : "border-danger/50 bg-danger/15 text-danger"
              }`}
            >
              <Bot size={11} aria-hidden="true" />
              {tutorData?.apiKeyConfigured ? "Chave NVIDIA cifrada OK" : "Chave IA ausente"}
            </span>
            <span className="rounded-full border border-line-ui bg-surface-2 px-2.5 py-0.5 tabular-nums text-text-soft">
              24h: <strong className="text-text">{tutorData?.stats.last24h ?? 0}</strong> · Total:{" "}
              <strong className="text-text">{tutorData?.stats.total ?? 0}</strong>
              {tutorData?.stats.avgLatencyMs ? ` · ~${tutorData.stats.avgLatencyMs}ms` : ""}
            </span>
          </div>
        </div>

        <form onSubmit={handleTutorSubmit} className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface-2/80 px-3.5 py-2.5 lg:col-span-4">
            <span className="text-xs font-medium text-text">Ômega Tutor ligado no portal</span>
            <input
              type="checkbox"
              checked={formTutor.enabled}
              onChange={(e) => setFormTutor((prev) => ({ ...prev, enabled: e.target.checked }))}
              className="h-4 w-4 accent-amber-400"
            />
          </label>

          <div className="lg:col-span-3">
            <label htmlFor="tutor-limit" className="block text-[11px] font-medium text-text-muted">
              Limite por IP / hora
            </label>
            <input
              id="tutor-limit"
              type="number"
              min={3}
              max={200}
              value={formTutor.maxRequestsPerHour}
              onChange={(e) =>
                setFormTutor((prev) => ({
                  ...prev,
                  maxRequestsPerHour: Math.max(3, Math.min(200, Number(e.target.value) || 25)),
                }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-line-ui bg-deep px-3 text-xs tabular-nums text-text focus:border-outros/70 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-5">
            <label htmlFor="tutor-welcome" className="block text-[11px] font-medium text-text-muted">
              Mensagem de boas-vindas do Tutor
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="tutor-welcome"
                type="text"
                maxLength={280}
                value={formTutor.welcomeMessage}
                onChange={(e) =>
                  setFormTutor((prev) => ({ ...prev, welcomeMessage: e.target.value }))
                }
                className="h-9 min-w-0 flex-1 rounded-lg border border-line-ui bg-deep px-3 text-xs text-text focus:border-outros/70 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingTutor}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-outros bg-outros px-3.5 text-xs font-semibold text-[#0B0D12] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Save size={13} aria-hidden="true" />
                {savingTutor ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* News Curator AI Control Card (Cloudflare D1 + Cron Telemetry) */}
      <section
        aria-labelledby="admin-news-curator-heading"
        className="rounded-2xl border border-naturezas/40 bg-surface p-5 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-naturezas/50 bg-[#080A0F] text-naturezas">
              <Newspaper size={15} aria-hidden="true" />
            </span>
            <div>
              <h2 id="admin-news-curator-heading" className="text-sm font-semibold text-text">
                Controle da IA de Atualidades (Notícias Oficiais)
              </h2>
              <p className="text-[11px] text-text-muted">
                Modelo dedicado: <strong className="font-mono text-text-soft">{newsCuratorData?.model || "nvidia/nemotron-3.5-super-vl-120b-a12b"}</strong> ·{" "}
                {newsCuratorData?.feedsCount ?? 33} feeds ({newsCuratorData?.institutionsCount ?? 20} instituições oficiais) · Cron Cloudflare a cada{" "}
                {formNewsCurator.intervalMinutes} min
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                formNewsCurator.enabled
                  ? "border-naturezas/45 bg-naturezas/15 text-text"
                  : "border-outros/50 bg-outros/15 text-text"
              }`}
            >
              <Bot size={11} aria-hidden="true" />
              {formNewsCurator.enabled ? "Curadoria ativa" : "Pausada pelo admin"}
            </span>
            <span className="rounded-full border border-line-ui bg-surface-2 px-2.5 py-0.5 tabular-nums text-text-soft">
              Acervo: <strong className="text-text">{newsCuratorData?.stats.totalItems ?? 0}</strong> notícias ·{" "}
              <strong className="text-text">{newsCuratorData?.stats.distinctSources ?? 0}</strong> fontes ativas
            </span>
            <Link
              href="/atualidades/"
              className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-surface-2 px-2.5 py-0.5 font-semibold text-text transition-colors hover:border-naturezas/60"
            >
              Ver /atualidades/
              <ArrowUpRight size={11} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <form onSubmit={handleNewsCuratorSubmit} className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface-2/80 px-3.5 py-2.5 lg:col-span-4">
            <span className="text-xs font-medium text-text">Curadoria automática ligada</span>
            <input
              type="checkbox"
              checked={formNewsCurator.enabled}
              onChange={(e) => setFormNewsCurator((prev) => ({ ...prev, enabled: e.target.checked }))}
              className="h-4 w-4 accent-emerald-400"
            />
          </label>

          <div className="lg:col-span-3">
            <label htmlFor="news-interval" className="block text-[11px] font-medium text-text-muted">
              Intervalo de checagem (min)
            </label>
            <input
              id="news-interval"
              type="number"
              min={15}
              max={240}
              value={formNewsCurator.intervalMinutes}
              onChange={(e) =>
                setFormNewsCurator((prev) => ({
                  ...prev,
                  intervalMinutes: Math.max(15, Math.min(240, Number(e.target.value) || 30)),
                }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-line-ui bg-deep px-3 text-xs tabular-nums text-text focus:border-naturezas/70 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-5">
            <label htmlFor="news-candidates" className="block text-[11px] font-medium text-text-muted">
              Candidatos avaliados por ciclo (6–36)
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="news-candidates"
                type="number"
                min={6}
                max={36}
                value={formNewsCurator.maxCandidatesPerCycle}
                onChange={(e) =>
                  setFormNewsCurator((prev) => ({
                    ...prev,
                    maxCandidatesPerCycle: Math.max(6, Math.min(36, Number(e.target.value) || 18)),
                  }))
                }
                className="h-9 min-w-0 flex-1 rounded-lg border border-line-ui bg-deep px-3 text-xs tabular-nums text-text focus:border-naturezas/70 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingNewsCurator}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-naturezas/60 bg-naturezas/18 px-3.5 text-xs font-semibold text-text transition-colors hover:bg-naturezas/28 disabled:opacity-50"
              >
                <Save size={13} aria-hidden="true" />
                {savingNewsCurator ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </div>
        </form>

        {/* Recent 30-min Sync Runs Log */}
        {newsCuratorData?.stats.syncRuns && newsCuratorData.stats.syncRuns.length > 0 ? (
          <div className="mt-4 rounded-xl border border-line bg-deep/65 p-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-text-muted">
              <span>Últimas checagens automáticas</span>
              <span className="font-mono text-[10px]">
                Última: {formatBrtFromIso(newsCuratorData.stats.lastSync?.checkedAt)}
              </span>
            </div>
            <div className="mt-2 divide-y divide-line/60">
              {newsCuratorData.stats.syncRuns.slice(0, 5).map((run, idx) => (
                <div
                  key={`${run.checkedAt}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-[11px]"
                >
                  <span className="font-mono text-text-soft">{formatBrtFromIso(run.checkedAt)}</span>
                  <span className="text-text-muted">
                    {run.sourcesChecked}/33 feeds · {run.candidatesFound} avaliados ·{" "}
                    <strong className="text-text">+{run.itemsAdded} publicadas</strong>
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      run.status === "ok"
                        ? "border-naturezas/40 bg-naturezas/12 text-text"
                        : "border-danger/45 bg-danger/12 text-danger"
                    }`}
                  >
                    {run.status === "ok" ? "OK" : run.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Cloud Controls: Announcement Banner + Operational Notes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Global Announcement Control (D1) */}
        <section
          aria-labelledby="admin-banner-heading"
          className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell size={16} aria-hidden="true" className="text-outros" />
              <h2 id="admin-banner-heading" className="text-sm font-semibold text-text">
                Faixa de Aviso Global do Portal
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-exatas/35 bg-exatas/10 px-2.5 py-0.5 text-[11px] font-medium text-[#BAE6FD]">
              <Cloud size={11} aria-hidden="true" />
              Cloudflare D1
            </span>
          </div>
          <p className="mt-1.5 text-xs text-text-muted">
            Publique avisos em tempo real no topo do site sem precisar refazer o build. Quando desativado, nada é exibido.
          </p>

          <form onSubmit={handleAnnouncementSubmit} className="mt-4 space-y-3.5">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface-2/80 px-3.5 py-2.5">
              <span className="text-xs font-medium text-text">Exibir faixa de aviso no portal</span>
              <input
                type="checkbox"
                checked={formAnn.active}
                onChange={(e) => setFormAnn((prev) => ({ ...prev, active: e.target.checked }))}
                className="h-4 w-4 accent-amber-400"
              />
            </label>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "info", label: "Informativo" },
                  { id: "success", label: "Novidade" },
                  { id: "warning", label: "Alerta" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFormAnn((prev) => ({ ...prev, tone: t.id }))}
                  className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                    formAnn.tone === t.id
                      ? "border-focus bg-focus/15 text-text"
                      : "border-line bg-surface-2 text-text-soft hover:text-text"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ann-title" className="block text-[11px] font-medium text-text-muted">
                  Título curto
                </label>
                <input
                  id="ann-title"
                  type="text"
                  maxLength={100}
                  value={formAnn.title}
                  onChange={(e) => setFormAnn((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Ex.: Novas aulas 3D publicadas"
                  className="mt-1 h-9 w-full rounded-lg border border-line-ui bg-deep px-3 text-xs text-text placeholder:text-text-muted focus:border-focus focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ann-href" className="block text-[11px] font-medium text-text-muted">
                  Link opcional (ex.: /exatas/geometria/)
                </label>
                <input
                  id="ann-href"
                  type="text"
                  maxLength={220}
                  value={formAnn.href}
                  onChange={(e) => setFormAnn((prev) => ({ ...prev, href: e.target.value }))}
                  placeholder="/explorar/"
                  className="mt-1 h-9 w-full rounded-lg border border-line-ui bg-deep px-3 text-xs text-text placeholder:text-text-muted focus:border-focus focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ann-msg" className="block text-[11px] font-medium text-text-muted">
                Mensagem do aviso
              </label>
              <input
                id="ann-msg"
                type="text"
                maxLength={280}
                value={formAnn.message}
                onChange={(e) => setFormAnn((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="Texto exibido na faixa superior do portal..."
                className="mt-1 h-9 w-full rounded-lg border border-line-ui bg-deep px-3 text-xs text-text placeholder:text-text-muted focus:border-focus focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <input
                type="text"
                maxLength={40}
                value={formAnn.ctaLabel}
                onChange={(e) => setFormAnn((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                placeholder="Texto do botão (ex.: Conferir)"
                aria-label="Texto do botão opcional"
                className="h-9 w-48 rounded-lg border border-line-ui bg-deep px-3 text-xs text-text placeholder:text-text-muted focus:border-focus focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingAnn}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-naturezas/50 bg-naturezas/15 px-4 text-xs font-semibold text-[#A7F3D0] transition-colors hover:bg-naturezas/25 disabled:opacity-50"
              >
                <Save size={13} aria-hidden="true" />
                {savingAnn ? "Salvando..." : "Salvar na nuvem"}
              </button>
            </div>
          </form>
        </section>

        {/* Admin Operational Notes (D1) */}
        <section
          aria-labelledby="admin-notes-heading"
          className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <StickyNote size={16} aria-hidden="true" className="text-humanas" />
              <h2 id="admin-notes-heading" className="text-sm font-semibold text-text">
                Caderno Operacional do Admin
              </h2>
            </div>
            <span className="text-xs tabular-nums text-text-muted">{notes.length} nota(s)</span>
          </div>

          <form onSubmit={handleNoteSubmit} className="mt-3.5 space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                maxLength={120}
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Título da nota ou tarefa..."
                aria-label="Título da nota administrativa"
                className="h-9 min-w-0 flex-1 rounded-lg border border-line-ui bg-deep px-3 text-xs text-text placeholder:text-text-muted focus:border-focus focus:outline-none"
              />
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value)}
                aria-label="Categoria da nota"
                className="h-9 rounded-lg border border-line-ui bg-deep px-2.5 text-xs text-text focus:border-focus focus:outline-none"
              >
                {NOTE_CATS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              maxLength={2000}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Detalhes, próximos ajustes de conteúdo ou lembretes técnicos..."
              aria-label="Conteúdo da nota administrativa"
              className="w-full rounded-lg border border-line-ui bg-deep p-2.5 text-xs text-text placeholder:text-text-muted focus:border-focus focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-soft">
                <input
                  type="checkbox"
                  checked={notePinned}
                  onChange={(e) => setNotePinned(e.target.checked)}
                  className="h-3.5 w-3.5 accent-violet-400"
                />
                Fixar no topo
              </label>
              <button
                type="submit"
                disabled={savingNote || !noteTitle.trim()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-humanas/50 bg-humanas/15 px-3.5 text-xs font-semibold text-[#C4B5FD] transition-colors hover:bg-humanas/25 disabled:opacity-50"
              >
                <Plus size={13} aria-hidden="true" />
                {savingNote ? "Salvando..." : "Adicionar nota"}
              </button>
            </div>
          </form>

          <div className="mt-4 max-h-60 space-y-2 overflow-y-auto pr-1">
            {notes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-surface-2/40 py-5 text-center text-xs text-text-muted">
                Nenhuma nota operacional registrada ainda.
              </p>
            ) : (
              notes.map((n) => {
                const cat = NOTE_CATS.find((c) => c.id === n.category) || NOTE_CATS[0];
                return (
                  <div
                    key={n.id}
                    className="rounded-xl border border-line bg-surface-2/75 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cat.cls}`}>
                            {cat.label}
                          </span>
                          <p className="text-xs font-semibold text-text">{n.title}</p>
                        </div>
                        {n.body ? (
                          <p className="mt-1 whitespace-pre-wrap text-xs text-text-soft">{n.body}</p>
                        ) : null}
                        <p className="mt-1 text-[10px] tabular-nums text-text-muted">
                          {formatBrtFromIso(n.created_at)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onTogglePinNote(n.id, !n.pinned)}
                          title={n.pinned ? "Desafixar" : "Fixar no topo"}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-text-soft transition-colors hover:text-text"
                        >
                          {n.pinned ? <PinOff size={12} aria-hidden="true" /> : <Pin size={12} aria-hidden="true" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(n.id)}
                          title="Excluir nota"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-text-soft transition-colors hover:border-danger/60 hover:text-danger"
                        >
                          <Trash2 size={12} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Local Data Control + Backup / Restore */}
      <section
        aria-labelledby="admin-storage-heading"
        className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Database size={16} aria-hidden="true" className="text-exatas" />
              <h2 id="admin-storage-heading" className="text-sm font-semibold text-text">
                Controle de Dados Locais, Backup e Restauração
              </h2>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              Uso atual neste navegador: {(totalLocalBytes / 1024).toFixed(1)} KB em {slots.filter((s) => s.raw !== null).length}/{slots.length} chaves ativas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportFullBackup}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-exatas/45 bg-exatas/12 px-3 text-xs font-medium text-[#BAE6FD] transition-colors hover:bg-exatas/20"
            >
              <Download size={13} aria-hidden="true" />
              Backup Completo (.json)
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
            >
              <Upload size={13} aria-hidden="true" />
              Restaurar JSON
            </button>

            {confirmResetAll ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-danger/55 bg-danger/15 px-2.5 py-1">
                <span className="text-[11px] font-medium text-danger">Confirmar reset total?</span>
                <button
                  type="button"
                  onClick={clearAllLocal}
                  className="rounded bg-danger px-2 py-0.5 text-[11px] font-semibold text-white hover:opacity-90"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="rounded border border-line px-2 py-0.5 text-[11px] text-text-soft hover:text-text"
                >
                  Não
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-danger/50 bg-danger/12 px-3 text-xs font-semibold text-danger transition-colors hover:bg-danger/20"
              >
                <RotateCcw size={13} aria-hidden="true" />
                Zerar dados locais
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wider text-text-muted">
                <th className="py-2 pr-3 font-medium">Bloco de Dados</th>
                <th className="py-2 pr-3 font-medium">Chave</th>
                <th className="py-2 pr-3 font-medium">Estado</th>
                <th className="py-2 pr-3 font-medium">Tamanho</th>
                <th className="py-2 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {slots.map((slot) => (
                <tr key={slot.key} className="hover:bg-surface-2/40">
                  <td className="py-2.5 pr-3">
                    <p className="font-medium text-text">{slot.label}</p>
                    <p className="text-[11px] text-text-muted">{slot.description}</p>
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-text-soft">
                    {slot.key}
                    <span className="ml-1.5 rounded bg-surface-3 px-1.5 py-0.5 text-[10px] text-text-muted">
                      {slot.storage}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-text-soft">{slot.summary}</td>
                  <td className="py-2.5 pr-3 tabular-nums text-text-muted">
                    {slot.bytes > 0 ? `${(slot.bytes / 1024).toFixed(2)} KB` : "0 KB"}
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={slot.raw === null}
                        onClick={() => setInspectSlot(slot)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-surface-2 px-2 text-[11px] text-text-soft transition-colors hover:text-text disabled:opacity-35"
                      >
                        <Eye size={11} aria-hidden="true" />
                        Ver
                      </button>
                      {confirmClearKey === slot.key ? (
                        <button
                          type="button"
                          onClick={() => clearOneSlot(slot)}
                          className="inline-flex h-7 items-center rounded-md bg-danger px-2 text-[11px] font-semibold text-white"
                        >
                          Confirmar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={slot.raw === null}
                          onClick={() => setConfirmClearKey(slot.key)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-surface-2 px-2 text-[11px] text-text-soft transition-colors hover:border-danger/55 hover:text-danger disabled:opacity-35"
                        >
                          <Trash2 size={11} aria-hidden="true" />
                          Limpar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {inspectSlot ? (
          <div className="mt-4 rounded-xl border border-line-ui bg-deep p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-xs font-semibold text-text">
                {inspectSlot.label} ({inspectSlot.key})
              </p>
              <button
                type="button"
                onClick={() => setInspectSlot(null)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line text-text-soft hover:text-text"
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
            <pre className="mt-2.5 max-h-56 overflow-auto rounded-lg bg-bg/90 p-3 font-mono text-[11px] leading-relaxed text-text-soft">
              {(() => {
                try {
                  return JSON.stringify(JSON.parse(inspectSlot.raw || ""), null, 2);
                } catch {
                  return inspectSlot.raw || "";
                }
              })()}
            </pre>
          </div>
        ) : null}
      </section>
    </div>
  );
}
