"use client";

/**
 * IntroOverlay — wrapper React fino em volta do motor vanilla (engine/intro.ts).
 * O motor é importado dinamicamente só no cliente, então não pesa no HTML
 * inicial nem quebra o export estático.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import type { IntroHandle } from "./engine/intro";
import { INTRO_CONFIG } from "./config";
import "./intro.css";

declare global {
  interface Window {
    __introMounted?: boolean;
    __introBootTimer?: number;
    __introStats?: { fps: number; particles: number };
  }
}

type Phase = "idle" | "playing" | "ending";

const SESSION_KEY = INTRO_CONFIG.sessionKey;

function shouldPlay(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    const forced = new URLSearchParams(window.location.search).has("intro");
    if (forced) return true;
    if (!INTRO_CONFIG.playOncePerSession) return true;
    return sessionStorage.getItem(SESSION_KEY) !== "1";
  } catch {
    // sessionStorage bloqueado: toca mesmo assim (só nesta visita).
    return true;
  }
}

export function IntroOverlay() {
  const [phase, setPhase] = useState<Phase>("idle");
  const bgRef = useRef<HTMLCanvasElement>(null);
  const fgRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<IntroHandle | null>(null);
  const finishedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  /** Idempotente: pode ser chamado pelo motor, pelo botão, por Esc ou por erro. */
  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* modo privado: sem problema */
    }

    engineRef.current?.destroy();
    engineRef.current = null;

    const html = document.documentElement;
    const main = document.getElementById("conteudo");
    const animated: Element[] = [];
    if (main) {
      // Anima só o conteúdo do site, nunca o próprio overlay.
      for (const el of Array.from(main.children)) {
        if (
          el.classList.contains("intro-root") ||
          el.classList.contains("intro-skip") ||
          el.tagName === "SCRIPT"
        ) {
          continue;
        }
        el.classList.add("intro-reveal-item");
        animated.push(el);
      }
    }

    setPhase("ending");
    timersRef.current.push(
      window.setTimeout(() => {
        html.classList.remove("intro-playing");
        setPhase("idle");
        timersRef.current.push(
          window.setTimeout(() => {
            animated.forEach((el) => el.classList.remove("intro-reveal-item"));
          }, 820),
        );
      }, 760),
    );
  }, []);

  // Decide tocar uma única vez, ao montar.
  useEffect(() => {
    const html = document.documentElement;
    if (window.__introBootTimer) {
      window.clearTimeout(window.__introBootTimer);
      window.__introBootTimer = undefined;
    }

    if (!shouldPlay()) {
      html.classList.remove("intro-boot");
      return;
    }

    window.__introMounted = true;
    html.classList.remove("intro-boot");
    html.classList.add("intro-playing");
    setPhase("playing");
  }, []);

  // Inicia (ou reinicia) o motor depois que os canvas existem.
  useEffect(() => {
    if (phase !== "playing") return;
    const bgCanvas = bgRef.current;
    const fgCanvas = fgRef.current;
    if (!bgCanvas || !fgCanvas) {
      finish();
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const { startIntro } = await import("./engine/intro");
        if (cancelled || finishedRef.current) return;
        engineRef.current = startIntro({
          bgCanvas,
          fgCanvas,
          onFinish: finish,
          onStats: (stats) => {
            window.__introStats = stats;
          },
        });
      } catch (error) {
        console.warn("[intro] indisponível, seguindo para o site.", error);
        finish();
      }
    })();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [phase, finish]);

  // Keep keyboard and screen readers inside the entrance until it has faded.
  useEffect(() => {
    if (phase === "idle") return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(
      "body > header, body > footer, body > .skip-link, #conteudo > *",
    )).filter((node) => !node.classList.contains("intro-root") &&
      !node.classList.contains("intro-skip") && node.tagName !== "SCRIPT");
    const saved = nodes.map((node) => ({ node, inert: node.inert,
      hidden: node.getAttribute("aria-hidden") }));
    for (const { node } of saved) {
      node.inert = true;
      node.setAttribute("aria-hidden", "true");
    }
    if (phase === "playing") {
      document.querySelector<HTMLButtonElement>(".intro-skip")?.focus({ preventScroll: true });
    }
    return () => {
      for (const { node, inert, hidden } of saved) {
        node.inert = inert;
        if (hidden === null) node.removeAttribute("aria-hidden");
        else node.setAttribute("aria-hidden", hidden);
      }
    };
  }, [phase]);
  // Garante restauração total se o componente sair no meio (navegação SPA).
  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
      clearTimers();
      const html = document.documentElement;
      html.classList.remove("intro-playing", "intro-boot");
      document
        .querySelectorAll(".intro-reveal-item")
        .forEach((el) => el.classList.remove("intro-reveal-item"));
    };
  }, [clearTimers]);

  if (phase === "idle") return null;

  return (
    <>
      <div
        className={`intro-root${phase === "ending" ? " intro-root--done" : ""}`}
        aria-hidden="true"
      >
        <canvas ref={bgRef} className="intro-canvas intro-bg" aria-hidden="true" />
        <canvas ref={fgRef} className="intro-canvas intro-fg" aria-hidden="true" />
        <div className="intro-vignette" aria-hidden="true" />
      </div>
      {phase === "playing" && (
        <button
          type="button"
          className="intro-skip"
          onClick={finish}
          aria-label="Pular introdução"
        >
          Pular introdução
        </button>
      )}
    </>
  );
}

