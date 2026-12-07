"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Box,
  Eye,
  EyeOff,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export type Scene3DId = "molecules" | "virus-dna" | "kepler-orbit" | "earth-layers";

type SubModeSpec = {
  id: string;
  label: string;
  caption: string;
};

const SCENE_META: Record<
  Scene3DId,
  {
    tag: string;
    title: string;
    subtitle: string;
    modes: SubModeSpec[];
  }
> = {
  molecules: {
    tag: "Estúdio 3D WebGL · Química Espacial",
    title: "Geometria Molecular 3D (PBR Interativo · Arraste 360°)",
    subtitle:
      "Inspecione ângulos reais previstos pela teoria VSEPR/RPECV, pares de elétrons livres e nuvem aromática π.",
    modes: [
      {
        id: "ch4",
        label: "CH₄ · Tetraédrica (109,5°)",
        caption: "Carbono sp³ no centro com 4 ligações simples simétricas a 109,5° (molécula apolar).",
      },
      {
        id: "h2o",
        label: "H₂O · Angular (104,5°)",
        caption: "Oxigênio com 2 pares de elétrons livres dourados comprimindo o ângulo H–O–H para 104,5° (polar!).",
      },
      {
        id: "co2",
        label: "CO₂ · Linear (180°)",
        caption: "Carbono sp com duas ligações duplas opostas a 180° — vetores dipolo se cancelam (apolar).",
      },
      {
        id: "nh3",
        label: "NH₃ · Piramidal (107°)",
        caption: "Nitrogênio com 1 par de elétrons livre no topo empurrando os 3 hidrogênios para baixo (polar).",
      },
      {
        id: "c6h6",
        label: "C₆H₆ · Benzeno (120°)",
        caption: "Anel aromático plano com 6 carbonos sp² e anel dourado representando a nuvem π em ressonância.",
      },
    ],
  },
  "virus-dna": {
    tag: "Estúdio 3D WebGL · Biologia Estrutural",
    title: "Capsídeo Viral Icosaédrico 3D & Dupla-Hélice de DNA 3D",
    subtitle:
      "Gire em 360° ou use a Vista Explodida para abrir o capsídeo de 20 faces triangulares e revelar o RNA interno, ou explore a hélice do DNA.",
    modes: [
      {
        id: "virus",
        label: "Capsídeo Viral 3D (Icosaedro)",
        caption:
          "Capsídeo icosaédrico translúcido (20 faces) com espículas glicoproteicas de encaixe e genoma interno — arraste 'Explodir' para inspecionar por dentro!",
      },
      {
        id: "dna",
        label: "Dupla-Hélice de DNA 3D",
        caption:
          "Duas fitas açúcar-fosfato antiparalelas (5'→3' e 3'→5') ligadas por pares complementares A=T (verde/âmbar) e C≡G (azul/rosa).",
      },
    ],
  },
  "kepler-orbit": {
    tag: "Estúdio 3D WebGL · Física Espacial",
    title: "Órbita Elíptica de Kepler 3D & Campo Magnético Dipolar 3D",
    subtitle:
      "Observe a velocidade orbital real variando entre periélio e afélio (2ª Lei de Kepler) ou os tubos fechados de campo magnético B.",
    modes: [
      {
        id: "kepler",
        label: "Órbita Elíptica (Kepler)",
        caption:
          "Sol num dos focos da elipse; clique em Animar para ver o planeta acelerar no periélio (perto) e desacelerar no afélio (longe).",
      },
      {
        id: "magnet",
        label: "Campo Magnético 3D (N → S)",
        caption:
          "Linhas de indução fechadas em 3D saindo do polo Norte (vermelho) e entrando no polo Sul (azul), com partículas indicando o sentido do vetor B.",
      },
    ],
  },
  "earth-layers": {
    tag: "Estúdio 3D WebGL · Geografia Física",
    title: "Globo Terrestre 3D: Camadas Internas e Atmosfera (até Exosfera)",
    subtitle:
      "Arraste a Vista Explodida para separar núcleo, manto, crosta e as 5 camadas concêntricas da atmosfera até a Exosfera.",
    modes: [
      {
        id: "interior",
        label: "Estrutura Interna (Corte 3D)",
        caption:
          "Núcleo interno sólido (Fe/Ni), núcleo externo líquido (gera o magnetismo terrestre), manto convectivo e crosta/litosfera.",
      },
      {
        id: "atmosfera",
        label: "Camadas da Atmosfera 3D",
        caption:
          "Envelopes concêntricos da Troposfera (nuvens), Estratosfera (Camada de Ozônio O₃), Mesosfera, Termosfera (ISS/auroras) e Exosfera (> 600 km).",
      },
    ],
  },
};

function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
      else mesh.material.dispose();
    }
  });
}

function makeBondCylinder(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
): THREE.Mesh {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 16);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

export function Interactive3DWebGL({
  scene: sceneId,
  initialMode,
  className = "",
}: {
  scene: Scene3DId;
  initialMode?: string;
  className?: string;
}): ReactNode {
  const meta = SCENE_META[sceneId];
  const [mode, setMode] = useState<string>(initialMode ?? meta.modes[0].id);
  // SEMPRE inicia pausado por padrão nas matérias fora de Exatas/Geometria!
  const [playing, setPlaying] = useState(false);
  const [explode, setExplode] = useState(0);
  const [xray, setXray] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const playingRef = useRef(false);

  useEffect(() => {
    playingRef.current = playing;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = playing;
    }
  }, [playing]);

  const currentMode = meta.modes.find((m) => m.id === mode) ?? meta.modes[0];

  const resetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0, 2.2, 5.4);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  const zoomStep = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = cam.position.clone().sub(ctrl.target);
    dir.setLength(Math.max(2.5, Math.min(11, dir.length() * factor)));
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 500, container.clientHeight || 310);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const threeScene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    threeScene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 500) / (container.clientHeight || 310),
      0.1,
      80,
    );
    camera.position.set(0, 2.2, 5.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.5;
    controls.maxDistance = 11;
    controls.autoRotate = playingRef.current;
    controls.autoRotateSpeed = 1.25;
    controlsRef.current = controls;

    // 3-point studio lighting
    threeScene.add(new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(5, 6, 5);
    threeScene.add(key);
    const rim = new THREE.DirectionalLight(0x818cf8, 1.3);
    rim.position.set(-5, -2, -4);
    threeScene.add(rim);

    const root = new THREE.Group();
    threeScene.add(root);

    // Optional animation updater callback per scene
    let onTick: ((elapsedSec: number) => void) | null = null;
    const exp = explode;

    if (sceneId === "molecules") {
      const bondMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.25,
        metalness: 0.55,
      });
      const makeAtom = (pos: THREE.Vector3, r: number, hex: number, emissive = 0x000000) => {
        const mat = new THREE.MeshPhysicalMaterial({
          color: hex,
          emissive,
          emissiveIntensity: 0.25,
          roughness: 0.16,
          metalness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          transparent: xray,
          opacity: xray ? 0.55 : 1,
        });
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat);
        m.position.copy(pos);
        root.add(m);
        return m;
      };

      const stretch = 1 + exp * 0.55;
      if (mode === "ch4") {
        makeAtom(new THREE.Vector3(0, 0, 0), 0.52, 0x475569);
        const s = 1.02 * stretch;
        const hs = [
          new THREE.Vector3(s, s, s),
          new THREE.Vector3(s, -s, -s),
          new THREE.Vector3(-s, s, -s),
          new THREE.Vector3(-s, -s, s),
        ];
        for (const h of hs) {
          root.add(makeBondCylinder(new THREE.Vector3(0, 0, 0), h, 0.085, bondMat));
          makeAtom(h, 0.31, 0x38bdf8, 0x0369a1);
        }
      } else if (mode === "h2o") {
        makeAtom(new THREE.Vector3(0, 0, 0), 0.56, 0xef4444, 0x7f1d1d);
        const half = (104.5 * Math.PI) / 360;
        const d = 1.52 * stretch;
        const h1 = new THREE.Vector3(Math.sin(half) * d, Math.cos(half) * d, 0);
        const h2 = new THREE.Vector3(-Math.sin(half) * d, Math.cos(half) * d, 0);
        root.add(makeBondCylinder(new THREE.Vector3(0, 0, 0), h1, 0.09, bondMat));
        root.add(makeBondCylinder(new THREE.Vector3(0, 0, 0), h2, 0.09, bondMat));
        makeAtom(h1, 0.32, 0x38bdf8, 0x0369a1);
        makeAtom(h2, 0.32, 0x38bdf8, 0x0369a1);
        // Translucent golden lone-pair lobes
        const lpMat = new THREE.MeshPhysicalMaterial({
          color: 0xfacc15,
          emissive: 0xa16207,
          emissiveIntensity: 0.4,
          roughness: 0.2,
          transparent: true,
          opacity: 0.45,
        });
        for (const zSign of [-1, 1]) {
          const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18), lpMat);
          lobe.scale.set(0.75, 1.25, 0.75);
          lobe.position.set(0, -0.78 * stretch, zSign * 0.68 * stretch);
          lobe.rotation.x = zSign * 0.65;
          root.add(lobe);
        }
      } else if (mode === "co2") {
        makeAtom(new THREE.Vector3(0, 0, 0), 0.5, 0x475569);
        const o1 = new THREE.Vector3(-1.68 * stretch, 0, 0);
        const o2 = new THREE.Vector3(1.68 * stretch, 0, 0);
        for (const dy of [-0.11, 0.11]) {
          root.add(makeBondCylinder(new THREE.Vector3(0, dy, 0), new THREE.Vector3(o1.x, dy, 0), 0.065, bondMat));
          root.add(makeBondCylinder(new THREE.Vector3(0, dy, 0), new THREE.Vector3(o2.x, dy, 0), 0.065, bondMat));
        }
        makeAtom(o1, 0.52, 0xef4444, 0x7f1d1d);
        makeAtom(o2, 0.52, 0xef4444, 0x7f1d1d);
      } else if (mode === "nh3") {
        const nPos = new THREE.Vector3(0, 0.32, 0);
        makeAtom(nPos, 0.54, 0x6366f1, 0x312e81);
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          const h = new THREE.Vector3(Math.cos(a) * 1.22 * stretch, -0.58 * stretch, Math.sin(a) * 1.22 * stretch);
          root.add(makeBondCylinder(nPos, h, 0.085, bondMat));
          makeAtom(h, 0.31, 0x38bdf8, 0x0369a1);
        }
        const lpMat = new THREE.MeshPhysicalMaterial({
          color: 0xfacc15,
          emissive: 0xa16207,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.5,
        });
        const lp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18), lpMat);
        lp.scale.set(0.8, 1.25, 0.8);
        lp.position.set(0, 1.15 * stretch, 0);
        root.add(lp);
      } else {
        // Benzene C6H6 with glowing delocalized pi-electron ring
        const rc = 1.25 * stretch;
        const rh = 2.02 * stretch;
        const cs: THREE.Vector3[] = [];
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          cs.push(new THREE.Vector3(Math.cos(a) * rc, 0, Math.sin(a) * rc));
        }
        for (let i = 0; i < 6; i++) {
          const nxt = cs[(i + 1) % 6];
          root.add(makeBondCylinder(cs[i], nxt, 0.075, bondMat));
          const a = (i * Math.PI) / 3;
          const h = new THREE.Vector3(Math.cos(a) * rh, 0, Math.sin(a) * rh);
          root.add(makeBondCylinder(cs[i], h, 0.055, bondMat));
          makeAtom(cs[i], 0.34, 0x475569);
          makeAtom(h, 0.22, 0x38bdf8, 0x0369a1);
        }
        const piMat = new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.55,
        });
        for (const dy of [-0.22, 0.22]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(rc * 0.72, 0.04, 14, 48), piMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = dy * (1 + exp);
          root.add(ring);
        }
      }
    } else if (sceneId === "virus-dna") {
      if (mode === "virus") {
        // Faceted icosahedral viral capsid + glowing inner coiled RNA + 12 crimson spike trimers!
        const rCap = 1.25;
        const icoGeo = new THREE.IcosahedronGeometry(rCap, 0);
        const capMat = new THREE.MeshPhysicalMaterial({
          color: 0x8b5cf6,
          emissive: 0x2e1065,
          emissiveIntensity: 0.35,
          roughness: 0.16,
          metalness: 0.12,
          clearcoat: 0.9,
          transparent: true,
          opacity: xray ? 0.22 : Math.max(0.28, 0.78 - exp * 0.45),
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const capsid = new THREE.Mesh(icoGeo, capMat);
        capsid.scale.setScalar(1 + exp * 0.35);
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(icoGeo),
          new THREE.LineBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.9 }),
        );
        capsid.add(edges);
        root.add(capsid);

        // Internal glowing coiled golden RNA helix
        const rnaPts: THREE.Vector3[] = [];
        for (let i = 0; i <= 80; i++) {
          const u = i / 80;
          const ang = u * Math.PI * 10;
          const rad = 0.55 * Math.sin(u * Math.PI) + 0.18;
          rnaPts.push(new THREE.Vector3(Math.cos(ang) * rad, (u - 0.5) * 1.4, Math.sin(ang) * rad));
        }
        const rnaCurve = new THREE.CatmullRomCurve3(rnaPts);
        const rnaGeo = new THREE.TubeGeometry(rnaCurve, 96, 0.055, 10, false);
        const rnaMat = new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.7,
          roughness: 0.25,
        });
        root.add(new THREE.Mesh(rnaGeo, rnaMat));

        // 12 glycoprotein spikes protruding from icosahedron vertices (exploded outward with slider!)
        const phi = (1 + Math.sqrt(5)) / 2;
        const rawVerts = [
          [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
          [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
          [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
        ];
        const stemMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.3 });
        const headMat = new THREE.MeshPhysicalMaterial({
          color: 0xf43f5e,
          emissive: 0x881337,
          emissiveIntensity: 0.35,
          clearcoat: 1,
          roughness: 0.15,
        });
        for (const [vx, vy, vz] of rawVerts) {
          const dir = new THREE.Vector3(vx, vy, vz).normalize();
          const base = dir.clone().multiplyScalar(rCap * (1 + exp * 0.52));
          const tip = dir.clone().multiplyScalar((rCap + 0.42) * (1 + exp * 0.55));
          root.add(makeBondCylinder(base, tip, 0.045, stemMat));
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), headMat);
          knob.position.copy(tip);
          root.add(knob);
        }
      } else {
        // True 3D Antiparallel Double-Helix DNA with smooth TubeGeometry backbones
        const steps = 18;
        const rad = 0.88 * (1 + exp * 0.32);
        const pts1: THREE.Vector3[] = [];
        const pts2: THREE.Vector3[] = [];
        const pairColors: Array<[number, number]> = [
          [0x34d399, 0xf59e0b], // A - T
          [0x38bdf8, 0xf472b6], // C - G
        ];
        for (let i = 0; i < steps; i++) {
          const t = i / (steps - 1);
          const y = (t - 0.5) * 3.6;
          const a = t * Math.PI * 3.0;
          const p1 = new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad);
          const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * rad, y, Math.sin(a + Math.PI) * rad);
          pts1.push(p1);
          pts2.push(p2);
          const mid = p1.clone().add(p2).multiplyScalar(0.5);
          const gap = exp * 0.18;
          const m1 = p1.clone().lerp(mid, 1 - gap);
          const m2 = p2.clone().lerp(mid, 1 - gap);
          const [c1, c2] = pairColors[i % 2];
          root.add(
            makeBondCylinder(
              p1,
              m1,
              0.055,
              new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.25, roughness: 0.25 }),
            ),
          );
          root.add(
            makeBondCylinder(
              p2,
              m2,
              0.055,
              new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.25, roughness: 0.25 }),
            ),
          );
        }
        const strand1Mat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, clearcoat: 0.8, roughness: 0.2 });
        const strand2Mat = new THREE.MeshPhysicalMaterial({ color: 0xa78bfa, clearcoat: 0.8, roughness: 0.2 });
        root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts1), 72, 0.085, 12, false), strand1Mat));
        root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 72, 0.085, 12, false), strand2Mat));
      }
    } else if (sceneId === "kepler-orbit") {
      if (mode === "kepler") {
        const a = 2.2;
        const b = 1.65;
        const focusX = -Math.sqrt(a * a - b * b); // Sun at left focus!
        const sun = new THREE.Mesh(
          new THREE.SphereGeometry(0.46, 32, 24),
          new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.25,
            roughness: 0.2,
          }),
        );
        sun.position.set(focusX, 0, 0);
        root.add(sun);

        // Glowing orbit ellipse
        const orbitPts: THREE.Vector3[] = [];
        for (let i = 0; i <= 96; i++) {
          const th = (i / 96) * Math.PI * 2;
          orbitPts.push(new THREE.Vector3(Math.cos(th) * a, 0, Math.sin(th) * b));
        }
        root.add(
          new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(orbitPts),
            new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 }),
          ),
        );

        // Planet (Earth)
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 24, 18),
          new THREE.MeshPhysicalMaterial({
            color: 0x0ea5e9,
            emissive: 0x0369a1,
            emissiveIntensity: 0.35,
            clearcoat: 1,
            roughness: 0.18,
          }),
        );
        root.add(planet);

        // Radius vector line from Sun to Planet
        const vecGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(focusX, 0, 0),
          new THREE.Vector3(a, 0, 0),
        ]);
        const vecLine = new THREE.Line(
          vecGeo,
          new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.75 }),
        );
        root.add(vecLine);

        const updateKepler = (meanAnomaly: number) => {
          const e = Math.abs(focusX) / a;
          // Solve Kepler equation M = E - e*sin(E) with 4 Newton steps
          let E = meanAnomaly;
          for (let k = 0; k < 4; k++) {
            E = E - (E - e * Math.sin(E) - meanAnomaly) / (1 - e * Math.cos(E));
          }
          const px = Math.cos(E) * a;
          const pz = Math.sin(E) * b;
          planet.position.set(px, 0, pz);
          const posAttr = vecGeo.getAttribute("position") as THREE.BufferAttribute;
          posAttr.setXYZ(1, px, 0, pz);
          posAttr.needsUpdate = true;
        };
        updateKepler(0.75);
        onTick = (sec) => updateKepler(0.75 + sec * 0.9);
      } else {
        // 3D Bar Magnet + glowing TubeGeometry dipole field loops
        const nHalf = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.56, 0.56),
          new THREE.MeshPhysicalMaterial({ color: 0xef4444, clearcoat: 0.7, roughness: 0.25 }),
        );
        nHalf.position.x = 0.575 + exp * 0.25;
        root.add(nHalf);

        const sHalf = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.56, 0.56),
          new THREE.MeshPhysicalMaterial({ color: 0x2563eb, clearcoat: 0.7, roughness: 0.25 }),
        );
        sHalf.position.x = -0.575 - exp * 0.25;
        root.add(sHalf);

        const loopMat = new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.62,
        });
        for (let plane = 0; plane < 6; plane++) {
          const phi = (plane / 6) * Math.PI;
          const pts: THREE.Vector3[] = [];
          for (let i = 0; i <= 32; i++) {
            const u = i / 32;
            const ang = u * Math.PI;
            const x = Math.cos(ang) * 1.12;
            const bulge = Math.sin(ang) * (1.35 + exp * 0.45);
            pts.push(new THREE.Vector3(x, Math.sin(phi) * bulge, Math.cos(phi) * bulge));
          }
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 8, false),
            loopMat,
          );
          root.add(tube);
        }
      }
    } else {
      // Geografia 3D: Earth Interior Layers OR Atmosphere Shells up to Exosphere!
      if (mode === "interior") {
        // Concentric layers with exploded axial separation + cutaway wedge!
        const layers = [
          { r: 0.52, color: 0xfef08a, emissive: 0xf59e0b, offset: 0, opacity: 1 }, // Núcleo interno
          { r: 0.92, color: 0xf97316, emissive: 0xc2410c, offset: 0.45, opacity: xray ? 0.55 : 0.94 }, // Núcleo externo
          { r: 1.48, color: 0xdc2626, emissive: 0x7f1d1d, offset: 0.95, opacity: xray ? 0.35 : 0.88 }, // Manto
          { r: 1.72, color: 0x0284c7, emissive: 0x065f46, offset: 1.45, opacity: xray ? 0.28 : 0.92 }, // Crosta/Oceanos
        ];
        layers.forEach((l, idx) => {
          const phiLen = idx === 0 ? Math.PI * 2 : Math.PI * 1.5; // Quarter wedge cutaway!
          const geo = new THREE.SphereGeometry(l.r, 36, 24, 0, phiLen);
          const mat = new THREE.MeshPhysicalMaterial({
            color: l.color,
            emissive: l.emissive,
            emissiveIntensity: idx < 2 ? 0.55 : 0.22,
            roughness: 0.28,
            clearcoat: idx === 3 ? 0.8 : 0.2,
            transparent: l.opacity < 1,
            opacity: l.opacity,
            side: THREE.DoubleSide,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.x = (idx - 1.5) * exp * 0.72;
          root.add(mesh);
        });
      } else {
        // Atmosphere concentric shells: Earth + Troposfera + Estratosfera(O3) + Mesosfera + Termosfera + Exosfera
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 36, 24),
          new THREE.MeshPhysicalMaterial({
            color: 0x0ea5e9,
            emissive: 0x065f46,
            emissiveIntensity: 0.3,
            roughness: 0.25,
            clearcoat: 0.8,
          }),
        );
        root.add(planet);

        const shells = [
          { r: 1.15, color: 0xfde68a, op: 0.22 }, // Troposfera
          { r: 1.38, color: 0x34d399, op: 0.20 }, // Estratosfera (O3)
          { r: 1.62, color: 0x38bdf8, op: 0.16 }, // Mesosfera
          { r: 1.88, color: 0x818cf8, op: 0.14 }, // Termosfera
          { r: 2.18, color: 0xc4b5fd, op: 0.11 }, // Exosfera
        ];
        shells.forEach((sh, idx) => {
          const geo = new THREE.SphereGeometry(sh.r, 32, 20, 0, exp > 0.05 ? Math.PI * 1.6 : Math.PI * 2);
          const mat = new THREE.MeshBasicMaterial({
            color: sh.color,
            transparent: true,
            opacity: xray ? sh.op * 0.7 : sh.op,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const m = new THREE.Mesh(geo, mat);
          m.position.x = (idx + 1) * exp * 0.36;
          root.add(m);
        });
      }
    }

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    });
    ro.observe(container);

    let rafId = 0;
    let elapsed = 0;
    let lastNow = performance.now();

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;
      if (playingRef.current) {
        elapsed += dt;
        onTick?.(elapsed);
      }
      controls.update();
      renderer.render(threeScene, camera);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      disposeObject(threeScene);
      envRT.dispose();
      renderer.dispose();
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, [sceneId, mode, explode, xray]);

  return (
    <figure
      className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border border-indigo-400/35 bg-[#080c17] p-4 text-[#f2f4f8] shadow-card sm:p-5 ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-indigo-300">
            <Box size={13} aria-hidden="true" />
            {meta.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{meta.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{meta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-indigo-400/50 bg-indigo-500/20 px-3 text-xs font-semibold text-indigo-100 transition-colors hover:bg-indigo-500/30 focus-visible:outline-none focus-visible:shadow-focus"
          >
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            {playing ? "Pausar" : "Animar"}
          </button>
          <button
            type="button"
            onClick={() => setXray((v) => !v)}
            aria-pressed={xray}
            className={`inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
              xray
                ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {xray ? <Eye size={12} aria-hidden="true" /> : <EyeOff size={12} aria-hidden="true" />}
            Raio-X
          </button>
        </div>
      </div>

      {/* Mode chips */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {meta.modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            aria-pressed={mode === m.id}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              mode === m.id
                ? "border-indigo-400/70 bg-indigo-500/25 text-indigo-100"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* WebGL Stage */}
      <div className="relative h-[270px] w-full overflow-hidden rounded-xl border border-white/10 bg-[#060912] sm:h-[310px]">
        {webglError ? (
          <div className="flex h-full items-center justify-center p-6 text-center text-xs text-slate-300">
            Visualização 3D WebGL indisponível neste dispositivo. Leia o resumo técnico abaixo.
          </div>
        ) : (
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            aria-label={`${meta.title} — ${currentMode.label}`}
          />
        )}

        <div className="pointer-events-none absolute left-3 top-2.5 rounded-full border border-white/10 bg-[#0b101d]/75 px-2.5 py-0.5 text-[10.5px] text-slate-300 backdrop-blur">
          Arraste para girar 360° · Scroll para zoom
        </div>

        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1">
          <button
            type="button"
            onClick={() => zoomStep(0.84)}
            aria-label="Aproximar modelo 3D"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#0d1322]/85 text-slate-200 hover:border-indigo-400 hover:text-white"
          >
            <ZoomIn size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomStep(1.18)}
            aria-label="Afastar modelo 3D"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#0d1322]/85 text-slate-200 hover:border-indigo-400 hover:text-white"
          >
            <ZoomOut size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            aria-label="Resetar visão 3D"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#0d1322]/85 text-slate-200 hover:border-indigo-400 hover:text-white"
          >
            <RotateCcw size={12} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Exploded-View Slider */}
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
          <Layers size={12} aria-hidden="true" />
          Vista Explodida
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={explode}
          onChange={(e) => setExplode(Number(e.target.value))}
          aria-label="Separar camadas em vista explodida"
          className="h-6 flex-1 cursor-pointer accent-indigo-400"
        />
        <span className="w-10 text-right font-mono text-[11px] text-indigo-200">
          {Math.round(explode * 100)}%
        </span>
      </div>

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-indigo-300">{currentMode.label}:</strong> {currentMode.caption}
      </figcaption>
    </figure>
  );
}
