"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  X,
} from "lucide-react";

const SPEED_OPTIONS = [0.95, 1, 1.15, 1.35, 1.5] as const;
const VOICE_STORAGE_KEY = "tudo-em-um:preferred-tts-voice-uri:v2";

type PassiveAudioPlayerProps = {
  containerRef: RefObject<HTMLDivElement | null>;
  contentKey: string;
  onClose: () => void;
};

type SpeakBlock = {
  el: HTMLElement;
  text: string;
  isHeading: boolean;
};

type RankedVoice = {
  voice: SpeechSynthesisVoice;
  score: number;
  label: string;
  isNeural: boolean;
};

function cleanForSpeech(raw: string): string {
  return raw
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[•·│|]/g, " ")
    .replace(/→/g, " leva a ")
    .replace(/↔/g, " em equilíbrio com ")
    .replace(/≥/g, " maior ou igual a ")
    .replace(/≤/g, " menor ou igual a ")
    .replace(/≠/g, " diferente de ")
    .replace(/≈/g, " aproximadamente ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoNaturalSentences(text: string): string[] {
  if (text.length <= 210) return [text];
  const rawParts = text.split(/(?<=[.!?;:])\s+/).map((s) => s.trim()).filter(Boolean);
  const chunks: string[] = [];
  let buf = "";
  for (const part of rawParts) {
    if (!buf) {
      buf = part;
      continue;
    }
    if (buf.length + 1 + part.length <= 210) {
      buf = `${buf} ${part}`;
    } else {
      chunks.push(buf);
      buf = part;
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length > 0 ? chunks : [text];
}

function collectSpeakableBlocks(root: HTMLElement | null): SpeakBlock[] {
  if (!root) return [];
  const candidates = Array.from(root.querySelectorAll<HTMLElement>("h2, h3, p, li"));
  const out: SpeakBlock[] = [];
  for (const el of candidates) {
    if (el.closest(".lab-dark-surface, aside, nav, table, figure, [aria-hidden='true']")) {
      continue;
    }
    const text = cleanForSpeech(el.innerText || el.textContent || "");
    if (text.length < 18) continue;
    const tag = el.tagName.toUpperCase();
    out.push({ el, text, isHeading: tag === "H2" || tag === "H3" });
  }
  return out;
}

function formatFriendlyVoiceLabel(v: SpeechSynthesisVoice, isNeural: boolean): string {
  const clean = v.name
    .replace(/Microsoft\s+/i, "")
    .replace(/\s+Online\s*\(Natural\)/i, "")
    .replace(/\s*-\s*Portuguese\s*\(Brazil\)/i, "")
    .replace(/\s*\(Brazil\)/i, "")
    .replace(/Google\s+português\s+do\s+Brasil/i, "Google Brasil")
    .trim();
  const base = clean || v.name;
  return isNeural ? `${base} (Natural)` : base;
}

function scorePortugueseVoice(v: SpeechSynthesisVoice): RankedVoice | null {
  const lang = (v.lang || "").toLowerCase();
  if (!lang.startsWith("pt")) return null;

  const name = v.name || "";
  const isPtBr = lang.startsWith("pt-br") || /brazil|brasil/i.test(name);
  let score = isPtBr ? 40 : 12;
  let isNeural = false;

  // Tier 1: Vozes Neurais Online (Edge/Azure Natural — qualidade de estúdio)
  if (/online.*natural|neural/i.test(name)) {
    score += 110;
    isNeural = true;
    if (/francisca|thalita|antonio|donato|brenda|giovanna|leticia|yara/i.test(name)) {
      score += 12;
    }
    if (/francisca/i.test(name)) score += 6;
  } else if (/google/i.test(name)) {
    // Tier 2: Google WaveNet / Neural no Chrome
    score += 88;
    isNeural = true;
  } else if (/enhanced|premium|siri|eloquence/i.test(name) || (/luciana|felipe|fernanda/i.test(name) && !/microsoft/i.test(name))) {
    // Tier 3: Apple Enhanced / Premium (macOS / iOS)
    score += 76;
    isNeural = true;
  } else if (!v.localService) {
    // Tier 4: Qualquer outra voz em nuvem
    score += 45;
    isNeural = true;
  } else if (/microsoft\s+(maria|daniel|heloisa)/i.test(name)) {
    // Penaliza vozes SAPI5 legadas (robóticas) para só entrarem como último recurso
    score -= 20;
  }

  return {
    voice: v,
    score,
    label: formatFriendlyVoiceLabel(v, isNeural),
    isNeural,
  };
}

function listRankedPortugueseVoices(): RankedVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const raw = window.speechSynthesis.getVoices();
  const ranked: RankedVoice[] = [];
  const seen = new Set<string>();
  for (const v of raw) {
    if (seen.has(v.voiceURI)) continue;
    const scored = scorePortugueseVoice(v);
    if (!scored) continue;
    seen.add(v.voiceURI);
    ranked.push(scored);
  }
  ranked.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label, "pt-BR"));
  return ranked;
}

export function PassiveAudioPlayer({
  containerRef,
  contentKey,
  onClose,
}: PassiveAudioPlayerProps) {
  const [supported, setSupported] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1); // 1x padrão
  const [currentIdx, setCurrentIdx] = useState(0);
  const [totalBlocks, setTotalBlocks] = useState(0);
  const [voices, setVoices] = useState<RankedVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");

  const blocksRef = useRef<SpeakBlock[]>([]);
  const activeElRef = useRef<HTMLElement | null>(null);
  const speedRef = useRef<number>(SPEED_OPTIONS[1]);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const cancelledRef = useRef(false);
  const pauseTimerRef = useRef<number | null>(null);

  const selectedVoiceMeta = useMemo(
    () => voices.find((v) => v.voice.voiceURI === selectedVoiceURI) ?? voices[0] ?? null,
    [voices, selectedVoiceURI],
  );

  useEffect(() => {
    voiceRef.current = selectedVoiceMeta?.voice ?? null;
  }, [selectedVoiceMeta]);

  // Carrega vozes corretamente ouvindo `voiceschanged` (Edge/Chrome carregam vozes Neurais de forma assíncrona)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }

    const syncVoices = () => {
      const list = listRankedPortugueseVoices();
      setVoices(list);
      if (list.length === 0) return;

      let saved = "";
      try {
        saved = window.localStorage.getItem(VOICE_STORAGE_KEY) ?? "";
      } catch {
        // Ignore storage errors
      }
      setSelectedVoiceURI((prev) => {
        if (prev && list.some((item) => item.voice.voiceURI === prev)) return prev;
        if (saved && list.some((item) => item.voice.voiceURI === saved)) return saved;
        return list[0].voice.voiceURI;
      });
    };

    syncVoices();
    const synth = window.speechSynthesis;
    synth.addEventListener("voiceschanged", syncVoices);
    const lateRetry = window.setTimeout(syncVoices, 350);
    return () => {
      synth.removeEventListener("voiceschanged", syncVoices);
      window.clearTimeout(lateRetry);
    };
  }, []);

  const clearHighlight = useCallback(() => {
    if (activeElRef.current) {
      activeElRef.current.removeAttribute("data-audio-speaking");
      activeElRef.current = null;
    }
  }, []);

  const clearPauseTimer = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    cancelledRef.current = true;
    clearPauseTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech errors.
      }
    }
    clearHighlight();
    setPlaying(false);
    setPaused(false);
  }, [clearHighlight, clearPauseTimer]);

  const speakAt = useCallback(
    (index: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSupported(false);
        return;
      }
      const list = blocksRef.current;
      if (index < 0 || index >= list.length) {
        stopSpeech();
        return;
      }

      cancelledRef.current = true;
      clearPauseTimer();
      window.speechSynthesis.cancel();
      clearHighlight();

      const item = list[index];
      setCurrentIdx(index);
      activeElRef.current = item.el;
      item.el.setAttribute("data-audio-speaking", "true");
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      item.el.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });

      const sentences = splitIntoNaturalSentences(item.text);
      cancelledRef.current = false;
      setPlaying(true);
      setPaused(false);

      const speakSentence = (sIdx: number) => {
        if (cancelledRef.current) return;
        if (sIdx >= sentences.length) {
          if (index + 1 < blocksRef.current.length) {
            const gapMs = item.isHeading ? 240 : 140;
            pauseTimerRef.current = window.setTimeout(() => {
              if (!cancelledRef.current) speakAt(index + 1);
            }, gapMs);
          } else {
            stopSpeech();
          }
          return;
        }

        const utterance = new SpeechSynthesisUtterance(sentences[sIdx]);
        utterance.lang = "pt-BR";
        utterance.rate = speedRef.current;
        utterance.pitch = 1;
        const chosen = voiceRef.current ?? listRankedPortugueseVoices()[0]?.voice ?? null;
        if (chosen) {
          utterance.voice = chosen;
          utterance.lang = chosen.lang || "pt-BR";
        }

        utterance.onend = () => {
          if (cancelledRef.current) return;
          if (sIdx + 1 < sentences.length) {
            pauseTimerRef.current = window.setTimeout(() => {
              if (!cancelledRef.current) speakSentence(sIdx + 1);
            }, 95);
          } else {
            speakSentence(sentences.length);
          }
        };

        utterance.onerror = () => {
          if (cancelledRef.current) return;
          stopSpeech();
        };

        window.speechSynthesis.speak(utterance);
      };

      speakSentence(0);
    },
    [clearHighlight, clearPauseTimer, stopSpeech],
  );

  // Recoleta blocos ao abrir ou trocar de página/modo
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    stopSpeech();
    const frame = window.requestAnimationFrame(() => {
      const blocks = collectSpeakableBlocks(containerRef.current);
      blocksRef.current = blocks;
      setTotalBlocks(blocks.length);
      setCurrentIdx(0);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      stopSpeech();
    };
  }, [containerRef, contentKey, stopSpeech]);

  const handleTogglePlay = () => {
    if (!supported) return;
    if (playing && !paused) {
      window.speechSynthesis.pause();
      setPaused(true);
      return;
    }
    if (playing && paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      return;
    }
    if (blocksRef.current.length === 0) {
      blocksRef.current = collectSpeakableBlocks(containerRef.current);
      setTotalBlocks(blocksRef.current.length);
    }
    speakAt(currentIdx < blocksRef.current.length ? currentIdx : 0);
  };

  const handleCycleSpeed = () => {
    const nextIdx = (speedIdx + 1) % SPEED_OPTIONS.length;
    setSpeedIdx(nextIdx);
    speedRef.current = SPEED_OPTIONS[nextIdx];
    if (playing) {
      speakAt(currentIdx);
    }
  };

  const handleVoiceChange = (uri: string) => {
    setSelectedVoiceURI(uri);
    const match = voices.find((v) => v.voice.voiceURI === uri);
    voiceRef.current = match?.voice ?? null;
    try {
      window.localStorage.setItem(VOICE_STORAGE_KEY, uri);
    } catch {
      // Ignore storage errors
    }
    if (playing) {
      speakAt(currentIdx);
    }
  };

  const handleStep = (delta: number) => {
    if (blocksRef.current.length === 0) return;
    const next = Math.max(0, Math.min(blocksRef.current.length - 1, currentIdx + delta));
    speakAt(next);
  };

  const handleClose = () => {
    stopSpeech();
    onClose();
  };

  return (
    <div
      role="region"
      aria-label="Player de áudio passivo da aula"
      className="mb-5 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-naturezas/40 bg-surface/95 px-3.5 py-2.5 shadow-card"
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-naturezas/40 bg-naturezas/15 text-[#a7f3d0]"
        >
          {playing && !paused ? <Volume2 size={15} /> : <Headphones size={15} />}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-xs font-semibold text-text">Áudio Passivo (pt-BR)</p>
            {selectedVoiceMeta?.isNeural ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-naturezas/35 bg-naturezas/12 px-2 py-0.5 text-[10px] font-semibold text-[#a7f3d0]">
                <Sparkles size={10} aria-hidden="true" />
                Voz Neural
              </span>
            ) : null}
          </div>
          <p className="text-[11px] tabular-nums text-text-muted">
            {!supported
              ? "Seu navegador não suporta síntese de voz."
              : totalBlocks > 0
                ? playing
                  ? paused
                    ? `Pausado · bloco ${currentIdx + 1} de ${totalBlocks}`
                    : `Narrando bloco ${currentIdx + 1} de ${totalBlocks}`
                  : `${totalBlocks} trechos prontos · cadência natural por frase`
                : "Nenhum trecho de texto encontrado nesta página."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {supported && voices.length > 0 ? (
          <label className="inline-flex items-center gap-1 text-[11px] text-text-muted">
            <span className="sr-only">Escolher voz de narração</span>
            <select
              aria-label="Escolher voz de narração"
              value={selectedVoiceMeta?.voice.voiceURI ?? ""}
              onChange={(e) => handleVoiceChange(e.target.value)}
              className="h-8 max-w-[11.5rem] truncate rounded-full border border-line bg-surface-2 px-2.5 text-[11px] font-medium text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {voices.map((item) => (
                <option key={item.voice.voiceURI} value={item.voice.voiceURI}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {supported && totalBlocks > 0 ? (
          <>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              disabled={currentIdx <= 0}
              aria-label="Trecho anterior"
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface-2 text-text-soft transition-colors hover:border-line-strong hover:text-text disabled:opacity-35 focus-visible:outline-none focus-visible:shadow-focus"
            >
              <SkipBack size={13} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={playing && !paused ? "Pausar narração" : "Iniciar narração"}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-text px-3.5 text-xs font-semibold text-inverse transition-colors hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus"
            >
              {playing && !paused ? (
                <>
                  <Pause size={13} aria-hidden="true" />
                  Pausar
                </>
              ) : (
                <>
                  <Play size={13} aria-hidden="true" />
                  {paused ? "Retomar" : "Ouvir"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleStep(1)}
              disabled={currentIdx >= totalBlocks - 1}
              aria-label="Próximo trecho"
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface-2 text-text-soft transition-colors hover:border-line-strong hover:text-text disabled:opacity-35 focus-visible:outline-none focus-visible:shadow-focus"
            >
              <SkipForward size={13} aria-hidden="true" />
            </button>

            {playing ? (
              <button
                type="button"
                onClick={stopSpeech}
                aria-label="Parar narração"
                className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface-2 text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                <Square size={12} aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleCycleSpeed}
              aria-label={`Velocidade da narração: ${SPEED_OPTIONS[speedIdx]}x`}
              className="inline-flex h-8 items-center rounded-full border border-line bg-surface-2 px-2.5 font-mono text-[11px] font-semibold tabular-nums text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {SPEED_OPTIONS[speedIdx]}×
            </button>
          </>
        ) : null}

        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar player de áudio"
          className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface-2 text-text-muted transition-colors hover:border-line-strong hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
