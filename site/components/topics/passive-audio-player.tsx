"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  X,
} from "lucide-react";

const SPEED_OPTIONS = [1, 1.25, 1.5, 1.75] as const;

type PassiveAudioPlayerProps = {
  containerRef: RefObject<HTMLDivElement | null>;
  contentKey: string;
  onClose: () => void;
};

type SpeakBlock = {
  el: HTMLElement;
  text: string;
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

function collectSpeakableBlocks(root: HTMLElement | null): SpeakBlock[] {
  if (!root) return [];
  const candidates = Array.from(
    root.querySelectorAll<HTMLElement>("h2, h3, p, li"),
  );
  const out: SpeakBlock[] = [];
  for (const el of candidates) {
    if (el.closest(".lab-dark-surface, aside, nav, table, [aria-hidden='true']")) {
      continue;
    }
    const text = cleanForSpeech(el.innerText || el.textContent || "");
    if (text.length < 18) continue;
    out.push({ el, text });
  }
  return out;
}

function pickPortugueseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const ptBr = voices.filter((v) => v.lang.toLowerCase().startsWith("pt-br"));
  const preferred = ptBr.find((v) =>
    /google|microsoft|maria|francisca|antonio|luciana|natural/i.test(v.name),
  );
  if (preferred) return preferred;
  if (ptBr[0]) return ptBr[0];
  return voices.find((v) => v.lang.toLowerCase().startsWith("pt")) ?? null;
}

export function PassiveAudioPlayer({
  containerRef,
  contentKey,
  onClose,
}: PassiveAudioPlayerProps) {
  const [supported, setSupported] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [totalBlocks, setTotalBlocks] = useState(0);

  const blocksRef = useRef<SpeakBlock[]>([]);
  const activeElRef = useRef<HTMLElement | null>(null);
  const speedRef = useRef<number>(SPEED_OPTIONS[0]);
  const cancelledRef = useRef(false);

  const clearHighlight = useCallback(() => {
    if (activeElRef.current) {
      activeElRef.current.removeAttribute("data-audio-speaking");
      activeElRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    cancelledRef.current = true;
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
  }, [clearHighlight]);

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

      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.lang = "pt-BR";
      utterance.rate = speedRef.current;
      const voice = pickPortugueseVoice();
      if (voice) utterance.voice = voice;

      cancelledRef.current = false;
      setPlaying(true);
      setPaused(false);

      utterance.onend = () => {
        if (cancelledRef.current) return;
        if (index + 1 < blocksRef.current.length) {
          speakAt(index + 1);
        } else {
          stopSpeech();
        }
      };

      utterance.onerror = () => {
        if (cancelledRef.current) return;
        stopSpeech();
      };

      window.speechSynthesis.speak(utterance);
    },
    [clearHighlight, stopSpeech],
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
          <p className="text-xs font-semibold text-text">
            Áudio Passivo (pt-BR)
          </p>
          <p className="text-[11px] tabular-nums text-text-muted">
            {!supported
              ? "Seu navegador não suporta síntese de voz."
              : totalBlocks > 0
                ? playing
                  ? paused
                    ? `Pausado · bloco ${currentIdx + 1} de ${totalBlocks}`
                    : `Narrando bloco ${currentIdx + 1} de ${totalBlocks}`
                  : `${totalBlocks} trechos prontos para ouvir`
                : "Nenhum trecho de texto encontrado nesta página."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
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
