"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import type { Scene3DId } from "./interactive-3d-webgl";

export type { Scene3DId };

const Interactive3DWebGLLazy = dynamic(
  () => import("./interactive-3d-webgl").then((m) => m.Interactive3DWebGL),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="my-5 flex h-[360px] w-full items-center justify-center rounded-2xl border border-indigo-400/25 bg-[#080c17] text-xs text-slate-400"
      >
        Carregando Estúdio 3D WebGL…
      </div>
    ),
  },
);

export function Interactive3DLab(props: {
  scene: Scene3DId;
  initialMode?: string;
  className?: string;
}): ReactNode {
  return <Interactive3DWebGLLazy {...props} />;
}

export const Interactive3DViewer = Interactive3DLab;
