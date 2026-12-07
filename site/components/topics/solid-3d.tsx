"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import type { Solid3DProps, SolidKind } from "./solid-3d-webgl";

export type { Solid3DProps, SolidKind };

const Solid3DWebGLLazy = dynamic(
  () => import("./solid-3d-webgl").then((m) => m.Solid3DWebGL),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="flex h-[390px] w-full items-center justify-center rounded-2xl border border-line-strong bg-[#070a12] text-xs text-slate-400"
      >
        Carregando Estúdio 3D WebGL…
      </div>
    ),
  },
);

/**
 * Wrapper leve que carrega o motor Three.js WebGL sob demanda (0 KB no First Load JS
 * das páginas sem sólidos 3D).
 */
export function Solid3D(props: Solid3DProps): ReactNode {
  return <Solid3DWebGLLazy {...props} />;
}
