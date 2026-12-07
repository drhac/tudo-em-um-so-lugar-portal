"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Box,
  Droplets,
  Eye,
  EyeOff,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export type SolidKind =
  | "cube"
  | "prism"
  | "tri-prism"
  | "pyramid"
  | "octahedron"
  | "compare-third"
  | "cylinder"
  | "cone"
  | "sphere"
  | "frustum";

export type Solid3DProps = {
  solid: SolidKind;
  dimensions?: {
    width?: number;
    depth?: number;
    height?: number;
    radius?: number;
    sides?: number;
  };
  className?: string;
  label?: string;
};

type ViewMode = "3d" | "slice" | "unfold" | "volume";
type CameraPreset = "iso" | "front" | "top";

const SOLID_TITLES: Record<SolidKind, string> = {
  cube: "Cubo (Hexaedro Regular)",
  prism: "Prisma Quadrangular",
  "tri-prism": "Prisma Triangular",
  pyramid: "Pirâmide Regular",
  octahedron: "Octaedro Regular",
  "compare-third": "Comparar: Prisma × Pirâmide (1/3)",
  cylinder: "Cilindro Circular Reto",
  cone: "Cone Circular Reto",
  sphere: "Esfera",
  frustum: "Tronco de Cone",
};

function computeEuler(solid: SolidKind, sides: number): { v: number; e: number; f: number } | null {
  switch (solid) {
    case "cube":
    case "prism":
      return { v: 8, e: 12, f: 6 };
    case "tri-prism":
      return { v: 6, e: 9, f: 5 };
    case "pyramid":
      return { v: sides + 1, e: sides * 2, f: sides + 1 };
    case "octahedron":
      return { v: 6, e: 12, f: 8 };
    default:
      return null;
  }
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).geometry) {
      (obj as THREE.Mesh).geometry.dispose();
    }
    const mat = (obj as THREE.Mesh).material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

function createDashedLine(
  a: THREE.Vector3,
  b: THREE.Vector3,
  color: number,
): THREE.Line {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
  const mat = new THREE.LineDashedMaterial({
    color,
    dashSize: 0.14,
    gapSize: 0.09,
    transparent: true,
    opacity: 0.9,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  return line;
}

function createGlowEdges(geo: THREE.BufferGeometry, color = 0xa5b4fc, opacity = 0.92): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(geo, 16);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
  return new THREE.LineSegments(edges, mat);
}

/**
 * Computes exact solid dimensions normalized to our 3D studio stage (~2.4 world units max).
 */
function getNormalizedDims(solid: SolidKind, dims?: Solid3DProps["dimensions"]) {
  const rawW = dims?.width ?? 4;
  const rawD = dims?.depth ?? rawW;
  const rawH = dims?.height ?? (solid === "cube" ? rawW : 4);
  const rawR = dims?.radius ?? 3;
  const sides = Math.max(3, Math.min(8, Math.round(dims?.sides ?? 4)));

  // Normalize so shapes fill the stage harmoniously regardless of slider extremes
  const scaleFactor = 0.42;
  const w = Math.max(0.9, Math.min(2.6, rawW * scaleFactor));
  const d = Math.max(0.9, Math.min(2.6, rawD * scaleFactor));
  const h = Math.max(1.0, Math.min(2.6, rawH * scaleFactor));
  const r = Math.max(0.65, Math.min(1.55, rawR * 0.34));

  return { rawW, rawD, rawH, rawR, sides, w, d, h, r };
}

/** Compute real cross-section area at normalized slice height t in [0.05..0.95] */
function computeSliceArea(
  solid: SolidKind,
  dims: ReturnType<typeof getNormalizedDims>,
  sliceFrac: number,
  tiltDeg: number,
): { area: number; shapeName: string } {
  const cosTilt = Math.max(0.45, Math.cos((tiltDeg * Math.PI) / 180));
  const { rawW, rawD, rawR, sides } = dims;
  const s = rawW;
  switch (solid) {
    case "cube":
    case "prism":
      return {
        area: (rawW * rawD) / cosTilt,
        shapeName: tiltDeg > 3 ? "Retângulo inclinado" : "Quadrado / Retângulo",
      };
    case "tri-prism":
      return {
        area: ((Math.sqrt(3) / 4) * s * s) / cosTilt,
        shapeName: "Triângulo equilátero",
      };
    case "pyramid": {
      const ratio = Math.max(0.04, 1 - sliceFrac);
      const baseArea =
        sides === 4
          ? s * s
          : (sides * s * s) / (4 * Math.tan(Math.PI / sides));
      return {
        area: (baseArea * ratio * ratio) / cosTilt,
        shapeName: sides === 3 ? "Triângulo" : sides === 4 ? "Quadrado semelhante" : `Polígono (${sides} lados)`,
      };
    }
    case "octahedron": {
      const ratio = sliceFrac <= 0.5 ? sliceFrac * 2 : (1 - sliceFrac) * 2;
      return {
        area: (s * s * ratio * ratio) / cosTilt,
        shapeName: "Quadrado central",
      };
    }
    case "cylinder":
      return {
        area: (Math.PI * rawR * rawR) / cosTilt,
        shapeName: tiltDeg > 3 ? "Elipse" : "Círculo",
      };
    case "cone": {
      const ratio = Math.max(0.04, 1 - sliceFrac);
      return {
        area: (Math.PI * (rawR * ratio) ** 2) / cosTilt,
        shapeName: tiltDeg > 3 ? "Elipse cônica" : "Círculo reduzido",
      };
    }
    case "frustum": {
      const rTop = rawR * 0.52;
      const rAtY = rawR + (rTop - rawR) * sliceFrac;
      return {
        area: (Math.PI * rAtY * rAtY) / cosTilt,
        shapeName: tiltDeg > 3 ? "Elipse" : "Círculo intermediário",
      };
    }
    case "sphere": {
      const yNorm = (sliceFrac - 0.5) * 2; // -1..1
      const rSlice = rawR * Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      return {
        area: Math.PI * rSlice * rSlice,
        shapeName: Math.abs(yNorm) < 0.08 ? "Círculo máximo" : "Círculo paralelo",
      };
    }
    case "compare-third": {
      const ratio = Math.max(0.04, 1 - sliceFrac);
      return {
        area: rawW * rawW + rawW * rawW * ratio * ratio,
        shapeName: "Prisma + Pirâmide (soma)",
      };
    }
  }
}

function computeTotalVolume(
  solid: SolidKind,
  dims: ReturnType<typeof getNormalizedDims>,
): { vol: number; unitLabel: string } {
  const { rawW, rawD, rawH, rawR, sides } = dims;
  switch (solid) {
    case "cube":
      return { vol: rawW ** 3, unitLabel: "u³" };
    case "prism":
      return { vol: rawW * rawD * rawH, unitLabel: "u³" };
    case "tri-prism":
      return { vol: (Math.sqrt(3) / 4) * rawW * rawW * rawH, unitLabel: "u³" };
    case "pyramid": {
      const baseA =
        sides === 4
          ? rawW * rawW
          : (sides * rawW * rawW) / (4 * Math.tan(Math.PI / sides));
      return { vol: (baseA * rawH) / 3, unitLabel: "u³" };
    }
    case "octahedron":
      return { vol: (Math.sqrt(2) / 3) * rawW ** 3, unitLabel: "u³" };
    case "compare-third":
      return { vol: rawW * rawW * rawH, unitLabel: "u³ (prisma)" };
    case "cylinder":
      return { vol: Math.PI * rawR * rawR * rawH, unitLabel: "u³" };
    case "cone":
      return { vol: (Math.PI * rawR * rawR * rawH) / 3, unitLabel: "u³" };
    case "frustum": {
      const r2 = rawR * 0.52;
      return { vol: (Math.PI * rawH * (rawR * rawR + rawR * r2 + r2 * r2)) / 3, unitLabel: "u³" };
    }
    case "sphere":
      return { vol: (4 / 3) * Math.PI * rawR ** 3, unitLabel: "u³" };
  }
}

export function Solid3DWebGL({
  solid,
  dimensions,
  className = "",
  label,
}: Solid3DProps): ReactNode {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(true);

  const [mode, setMode] = useState<ViewMode>("3d");
  const [xray, setXray] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [sliceFrac, setSliceFrac] = useState(0.5);
  const [sliceTilt, setSliceTilt] = useState(0);
  const [unfoldAmt, setUnfoldAmt] = useState(0.65);
  const [fillFrac, setFillFrac] = useState(0.62);
  const [webglError, setWebglError] = useState(false);
  const [axisProj, setAxisProj] = useState<{
    x: [number, number];
    y: [number, number];
    z: [number, number];
  }>({ x: [18, 6], y: [0, -18], z: [-14, 10] });

  const norm = useMemo(
    () => getNormalizedDims(solid, dimensions),
    [solid, dimensions?.width, dimensions?.depth, dimensions?.height, dimensions?.radius, dimensions?.sides],
  );
  const euler = useMemo(() => computeEuler(solid, norm.sides), [solid, norm.sides]);
  const sliceInfo = useMemo(
    () => computeSliceArea(solid, norm, sliceFrac, sliceTilt),
    [solid, norm, sliceFrac, sliceTilt],
  );
  const volInfo = useMemo(() => computeTotalVolume(solid, norm), [solid, norm]);

  // Respect prefers-reduced-motion on initial mount
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setAutoRotate(false);
      autoRotateRef.current = false;
    }
  }, []);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  const setCameraPreset = (preset: CameraPreset) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    if (preset === "iso") cam.position.set(4.1, 3.1, 4.4);
    else if (preset === "front") cam.position.set(0, 0.35, 5.9);
    else cam.position.set(0.01, 6.1, 0.4);
    ctrl.target.set(0, 0, 0);
    ctrl.update();
  };

  const zoomStep = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = cam.position.clone().sub(ctrl.target);
    const nextLen = Math.max(2.6, Math.min(10.5, dir.length() * factor));
    dir.setLength(nextLen);
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  };

  // Main Three.js WebGL lifecycle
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
    renderer.setSize(container.clientWidth || 460, container.clientHeight || 340);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.localClippingEnabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const aspect = (container.clientWidth || 460) / (container.clientHeight || 340);
    const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 60);
    camera.position.set(4.1, 3.1, 4.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.1;
    controlsRef.current = controls;

    // 3-point studio lighting
    scene.add(new THREE.HemisphereLight(0xc7d2fe, 0x0f172a, 0.9));
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.1);
    keyLight.position.set(5, 7, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.35);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Subtle OLED perspective floor grid
    const floorY = -norm.h / 2 - 0.02;
    const grid = new THREE.GridHelper(9.5, 18, 0x334155, 0x1e293b);
    grid.position.y = floorY;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.34;
    });
    scene.add(grid);

    // Build clipping plane for Corte 3D mode
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
    const activeClips: THREE.Plane[] = [];
    if (mode === "slice") {
      const tiltRad = (sliceTilt * Math.PI) / 180;
      const normal = new THREE.Vector3(Math.sin(tiltRad), -Math.cos(tiltRad), 0).normalize();
      const yCut = -norm.h / 2 + sliceFrac * norm.h;
      clipPlane.setFromNormalAndCoplanarPoint(normal, new THREE.Vector3(0, yCut, 0));
      activeClips.push(clipPlane);
    }

    // Main PBR translucent luminous glass material
    const faceOpacity = mode === "volume" ? 0.22 : xray ? 0.16 : 0.46;
    const mainMat = new THREE.MeshPhysicalMaterial({
      color: 0x6366f1,
      emissive: 0x1e1b4b,
      emissiveIntensity: 0.32,
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: faceOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      clippingPlanes: activeClips,
    });

    const accentMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x082f49,
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: 0.9,
      transparent: true,
      opacity: mode === "volume" ? 0.24 : xray ? 0.18 : 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
      clippingPlanes: activeClips,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const { w, d, h, r, sides } = norm;
    const unfold = mode === "unfold" ? unfoldAmt : 0;

    // Helper: add a hinged/unfoldable quad face or standard mesh
    const addMeshWithEdges = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      edgeColor = 0xa5b4fc,
      parent: THREE.Object3D = rootGroup,
    ) => {
      const mesh = new THREE.Mesh(geo, mat);
      parent.add(mesh);
      const edges = createGlowEdges(geo, edgeColor, xray ? 0.96 : 0.88);
      if (activeClips.length > 0) {
        (edges.material as THREE.LineBasicMaterial).clippingPlanes = activeClips;
      }
      mesh.add(edges);
      return mesh;
    };

    // Helper: add glowing vertex pearls
    const addVertices = (pts: THREE.Vector3[]) => {
      const vGeo = new THREE.SphereGeometry(0.048, 12, 12);
      const vMat = new THREE.MeshBasicMaterial({ color: 0xe0e7ff });
      for (const p of pts) {
        const s = new THREE.Mesh(vGeo, vMat);
        s.position.copy(p);
        rootGroup.add(s);
      }
    };

    // Build Solid Geometry (with real hinged net unfolding when mode === "unfold"!)
    if ((solid === "cube" || solid === "prism") && mode === "unfold") {
      const bw = w;
      const bd = solid === "cube" ? w : d;
      const bh = solid === "cube" ? w : h;
      const yFloor = -bh / 2;
      const a90 = unfold * (Math.PI / 2);

      // Base (fixed on floor)
      const baseGeo = new THREE.PlaneGeometry(bw, bd);
      baseGeo.rotateX(-Math.PI / 2);
      const baseM = addMeshWithEdges(baseGeo, accentMat, 0x7dd3fc);
      baseM.position.y = yFloor;

      // Front wall (+Z edge hinges outward around X)
      const frontPivot = new THREE.Group();
      frontPivot.position.set(0, yFloor, bd / 2);
      frontPivot.rotation.x = a90;
      const frontGeo = new THREE.PlaneGeometry(bw, bh);
      frontGeo.translate(0, bh / 2, 0);
      addMeshWithEdges(frontGeo, mainMat, 0xa5b4fc, frontPivot);
      rootGroup.add(frontPivot);

      // Back wall (-Z edge hinges outward around -X) + Top lid hinged at top of back wall!
      const backPivot = new THREE.Group();
      backPivot.position.set(0, yFloor, -bd / 2);
      backPivot.rotation.x = -a90;
      const backGeo = new THREE.PlaneGeometry(bw, bh);
      backGeo.translate(0, bh / 2, 0);
      addMeshWithEdges(backGeo, mainMat, 0xa5b4fc, backPivot);

      const topPivot = new THREE.Group();
      topPivot.position.set(0, bh, 0);
      topPivot.rotation.x = -a90;
      const topGeo = new THREE.PlaneGeometry(bw, bd);
      topGeo.rotateX(-Math.PI / 2);
      topGeo.translate(0, 0, bd / 2);
      addMeshWithEdges(topGeo, accentMat, 0x7dd3fc, topPivot);
      backPivot.add(topPivot);
      rootGroup.add(backPivot);

      // Left wall (-X edge hinges around +Z)
      const leftPivot = new THREE.Group();
      leftPivot.position.set(-bw / 2, yFloor, 0);
      leftPivot.rotation.z = a90;
      const leftGeo = new THREE.PlaneGeometry(bd, bh);
      leftGeo.rotateY(Math.PI / 2);
      leftGeo.translate(0, bh / 2, 0);
      addMeshWithEdges(leftGeo, mainMat, 0xa5b4fc, leftPivot);
      rootGroup.add(leftPivot);

      // Right wall (+X edge hinges around -Z)
      const rightPivot = new THREE.Group();
      rightPivot.position.set(bw / 2, yFloor, 0);
      rightPivot.rotation.z = -a90;
      const rightGeo = new THREE.PlaneGeometry(bd, bh);
      rightGeo.rotateY(Math.PI / 2);
      rightGeo.translate(0, bh / 2, 0);
      addMeshWithEdges(rightGeo, mainMat, 0xa5b4fc, rightPivot);
      rootGroup.add(rightPivot);
    } else if (solid === "pyramid" && mode === "unfold") {
      // Real hinged n-sided pyramid net unfolding!
      const circumR = w / (2 * Math.sin(Math.PI / sides));
      const apothem = circumR * Math.cos(Math.PI / sides);
      const slant = Math.hypot(h, apothem);
      const yFloor = -h / 2;
      const dihedral = Math.atan2(h, apothem); // angle from horizontal inward
      const openAngle = unfold * (Math.PI - dihedral);

      // Base polygon
      const shape = new THREE.Shape();
      for (let i = 0; i < sides; i++) {
        const ang = (i / sides) * Math.PI * 2 + Math.PI / sides;
        const px = Math.cos(ang) * circumR;
        const py = Math.sin(ang) * circumR;
        if (i === 0) shape.moveTo(px, py);
        else shape.lineTo(px, py);
      }
      shape.closePath();
      const baseGeo = new THREE.ShapeGeometry(shape);
      baseGeo.rotateX(-Math.PI / 2);
      const baseM = addMeshWithEdges(baseGeo, accentMat, 0x7dd3fc);
      baseM.position.y = yFloor;

      // Hinged triangular lateral faces
      const triShape = new THREE.Shape();
      triShape.moveTo(-w / 2, 0);
      triShape.lineTo(w / 2, 0);
      triShape.lineTo(0, slant);
      triShape.closePath();
      const triGeo = new THREE.ShapeGeometry(triShape);

      for (let i = 0; i < sides; i++) {
        const midAng = (i / sides) * Math.PI * 2;
        const holder = new THREE.Group();
        holder.position.set(0, yFloor, 0);
        holder.rotation.y = midAng;

        const hinge = new THREE.Group();
        hinge.position.set(0, 0, apothem);
        // At unfold=0, tip tilts INWARD by -(Math.PI/2 - dihedral) so it meets apex at (0, h, 0)
        // As unfold -> 1, it rotates outward flat onto the XZ plane (+Math.PI/2)
        const startRotX = -(Math.PI / 2 - dihedral);
        hinge.rotation.x = startRotX + openAngle;
        addMeshWithEdges(triGeo.clone(), mainMat, 0xa5b4fc, hinge);
        holder.add(hinge);
        rootGroup.add(holder);
      }
    } else if (solid === "cube" || solid === "prism") {
      const bw = w;
      const bd = solid === "cube" ? w : d;
      const bh = solid === "cube" ? w : h;
      const geo = new THREE.BoxGeometry(bw, bh, bd);
      addMeshWithEdges(geo, mainMat, 0xa5b4fc);
      if (mode === "3d") {
        const pts: THREE.Vector3[] = [];
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            for (const sz of [-1, 1]) {
              pts.push(new THREE.Vector3((sx * bw) / 2, (sy * bh) / 2, (sz * bd) / 2));
            }
          }
        }
        addVertices(pts);
      }
    } else if (solid === "tri-prism") {
      const triR = w / Math.sqrt(3);
      if (mode === "unfold") {
        // Radial exploded view of triangular prism (2 caps + 3 lateral faces)
        const sep = unfold * 0.72;
        const capGeo = new THREE.CylinderGeometry(triR, triR, 0.02, 3);
        const topCap = addMeshWithEdges(capGeo, accentMat, 0x7dd3fc);
        topCap.position.y = h / 2 + sep;
        const botCap = addMeshWithEdges(capGeo.clone(), accentMat, 0x7dd3fc);
        botCap.position.y = -h / 2 - sep;
        const wallGeo = new THREE.CylinderGeometry(triR, triR, h, 3, 1, true);
        addMeshWithEdges(wallGeo, mainMat, 0xa5b4fc);
      } else {
        const geo = new THREE.CylinderGeometry(triR, triR, h, 3);
        addMeshWithEdges(geo, mainMat, 0xa5b4fc);
      }
    } else if (solid === "pyramid") {
      const circumR = w / (2 * Math.sin(Math.PI / sides));
      const geo = new THREE.ConeGeometry(circumR, h, sides);
      addMeshWithEdges(geo, mainMat, 0xa5b4fc);
    } else if (solid === "octahedron") {
      const rad = w * 0.62;
      if (mode === "unfold") {
        // Split top and bottom pyramids cleanly apart!
        const sep = unfold * 0.68;
        const halfGeo = new THREE.ConeGeometry(rad, rad, 4);
        const topHalf = addMeshWithEdges(halfGeo, mainMat, 0xa5b4fc);
        topHalf.position.y = rad / 2 + sep;
        const botHalf = addMeshWithEdges(halfGeo.clone(), accentMat, 0x7dd3fc);
        botHalf.rotation.x = Math.PI;
        botHalf.position.y = -rad / 2 - sep;
      } else {
        const geo = new THREE.OctahedronGeometry(rad);
        addMeshWithEdges(geo, mainMat, 0xa5b4fc);
      }
    } else if (solid === "compare-third") {
      const sep = 1.15 + unfold * 0.35;
      // Left: Prism
      const prismGeo = new THREE.BoxGeometry(w * 0.78, h, w * 0.78);
      const prismMesh = addMeshWithEdges(prismGeo, mainMat, 0xa5b4fc);
      prismMesh.position.x = -sep;
      // Right: Pyramid (exact same base & height -> 1/3 volume!)
      const pyrR = (w * 0.78) / Math.SQRT2;
      const pyrGeo = new THREE.ConeGeometry(pyrR, h, 4);
      pyrGeo.rotateY(Math.PI / 4);
      const pyrMesh = addMeshWithEdges(pyrGeo, accentMat, 0x34d399);
      pyrMesh.position.x = sep;
    } else if (solid === "cylinder") {
      if (mode === "unfold") {
        const sep = unfold * 0.75;
        const wall = new THREE.CylinderGeometry(r, r, h, 40, 1, true);
        addMeshWithEdges(wall, mainMat, 0xa5b4fc);
        const cap = new THREE.CircleGeometry(r, 40);
        cap.rotateX(-Math.PI / 2);
        const topC = addMeshWithEdges(cap, accentMat, 0x7dd3fc);
        topC.position.y = h / 2 + sep;
        const botC = addMeshWithEdges(cap.clone(), accentMat, 0x7dd3fc);
        botC.position.y = -h / 2 - sep;
      } else {
        const geo = new THREE.CylinderGeometry(r, r, h, 40);
        addMeshWithEdges(geo, mainMat, 0xa5b4fc);
      }
    } else if (solid === "cone") {
      if (mode === "unfold") {
        const sep = unfold * 0.72;
        const wall = new THREE.ConeGeometry(r, h, 40, 1, true);
        const wMesh = addMeshWithEdges(wall, mainMat, 0xa5b4fc);
        wMesh.position.y = sep * 0.4;
        const cap = new THREE.CircleGeometry(r, 40);
        cap.rotateX(-Math.PI / 2);
        const botC = addMeshWithEdges(cap, accentMat, 0x7dd3fc);
        botC.position.y = -h / 2 - sep * 0.6;
      } else {
        const geo = new THREE.ConeGeometry(r, h, 40);
        addMeshWithEdges(geo, mainMat, 0xa5b4fc);
      }
    } else if (solid === "frustum") {
      const rTop = r * 0.52;
      if (mode === "unfold") {
        const sep = unfold * 0.72;
        const wall = new THREE.CylinderGeometry(rTop, r, h, 40, 1, true);
        addMeshWithEdges(wall, mainMat, 0xa5b4fc);
        const topCap = new THREE.CircleGeometry(rTop, 40);
        topCap.rotateX(-Math.PI / 2);
        const tM = addMeshWithEdges(topCap, accentMat, 0x7dd3fc);
        tM.position.y = h / 2 + sep;
        const botCap = new THREE.CircleGeometry(r, 40);
        botCap.rotateX(-Math.PI / 2);
        const bM = addMeshWithEdges(botCap, accentMat, 0x7dd3fc);
        bM.position.y = -h / 2 - sep;
      } else {
        const geo = new THREE.CylinderGeometry(rTop, r, h, 40);
        addMeshWithEdges(geo, mainMat, 0xa5b4fc);
      }
    } else if (solid === "sphere") {
      if (mode === "unfold") {
        // Two glowing hemispheres separating cleanly to expose equator circle & radius r!
        const sep = unfold * 0.68;
        const hemiTop = new THREE.SphereGeometry(r, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2);
        const tM = addMeshWithEdges(hemiTop, mainMat, 0xa5b4fc);
        tM.position.y = sep;
        const hemiBot = new THREE.SphereGeometry(r, 36, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
        const bM = addMeshWithEdges(hemiBot, mainMat, 0xa5b4fc);
        bM.position.y = -sep;
        const eq = new THREE.CircleGeometry(r, 40);
        eq.rotateX(-Math.PI / 2);
        addMeshWithEdges(eq, accentMat, 0xfbbf24);
      } else {
        const geo = new THREE.SphereGeometry(r, 36, 24);
        addMeshWithEdges(geo, mainMat, 0xa5b4fc);
        // Subtle glowing equator ring for depth perception
        const ringGeo = new THREE.TorusGeometry(r * 1.004, 0.012, 8, 64);
        ringGeo.rotateX(Math.PI / 2);
        rootGroup.add(new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })));
      }
    }

    // Internal dashed altitude h + radius r markers (visible in X-Ray or 3D mode)
    if (mode === "3d" && solid !== "compare-third") {
      const hHalf = solid === "sphere" ? r : solid === "cube" ? w / 2 : h / 2;
      if (solid !== "sphere") {
        rootGroup.add(
          createDashedLine(
            new THREE.Vector3(0, -hHalf, 0),
            new THREE.Vector3(0, hHalf, 0),
            0xfbbf24,
          ),
        );
        // Right-angle foot marker
        const foot = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0.18, -hHalf, 0),
          new THREE.Vector3(0.18, -hHalf + 0.18, 0),
          new THREE.Vector3(0, -hHalf + 0.18, 0),
        ]);
        rootGroup.add(new THREE.Line(foot, new THREE.LineBasicMaterial({ color: 0xf59e0b })));
      }
      if (solid === "cylinder" || solid === "cone" || solid === "sphere" || solid === "frustum") {
        const ry = solid === "sphere" ? 0 : -hHalf;
        rootGroup.add(
          createDashedLine(
            new THREE.Vector3(0, ry, 0),
            new THREE.Vector3(r, ry, 0),
            0x34d399,
          ),
        );
      }
    }

    // Corte 3D visual translucent laser cutting plane
    if (mode === "slice") {
      const yCut = -h / 2 + sliceFrac * h;
      const tiltRad = (sliceTilt * Math.PI) / 180;
      const planeW = Math.max(w, r * 2) * 1.65;
      const cutGeo = new THREE.PlaneGeometry(planeW, planeW);
      cutGeo.rotateX(-Math.PI / 2);
      const cutMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const cutMesh = new THREE.Mesh(cutGeo, cutMat);
      cutMesh.position.y = yCut;
      cutMesh.rotation.z = tiltRad;
      cutMesh.add(createGlowEdges(cutGeo, 0xfbbf24, 0.95));
      rootGroup.add(cutMesh);
    }

    // Volume Mode: Luminous emerald-cyan liquid fill inside solid!
    if (mode === "volume" && fillFrac > 0.02) {
      const liqMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x065f46,
        emissiveIntensity: 0.55,
        roughness: 0.12,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.72,
      });
      const fh = (solid === "cube" ? w : solid === "sphere" ? r * 2 : h) * fillFrac;
      const totalH = solid === "cube" ? w : solid === "sphere" ? r * 2 : h;
      const yBot = -totalH / 2;

      if (solid === "cube" || solid === "prism") {
        const bd = solid === "cube" ? w : d;
        const g = new THREE.BoxGeometry(w * 0.96, fh, bd * 0.96);
        const m = new THREE.Mesh(g, liqMat);
        m.position.y = yBot + fh / 2;
        rootGroup.add(m);
      } else if (solid === "tri-prism") {
        const triR = (w / Math.sqrt(3)) * 0.95;
        const g = new THREE.CylinderGeometry(triR, triR, fh, 3);
        const m = new THREE.Mesh(g, liqMat);
        m.position.y = yBot + fh / 2;
        rootGroup.add(m);
      } else if (solid === "cylinder") {
        const g = new THREE.CylinderGeometry(r * 0.96, r * 0.96, fh, 40);
        const m = new THREE.Mesh(g, liqMat);
        m.position.y = yBot + fh / 2;
        rootGroup.add(m);
      } else if (solid === "cone") {
        const rTop = r * (1 - fillFrac) * 0.96;
        const g = new THREE.CylinderGeometry(rTop, r * 0.96, fh, 40);
        const m = new THREE.Mesh(g, liqMat);
        m.position.y = yBot + fh / 2;
        rootGroup.add(m);
      } else if (solid === "frustum") {
        const rTopFull = r * 0.52;
        const rAtFill = (r + (rTopFull - r) * fillFrac) * 0.96;
        const g = new THREE.CylinderGeometry(rAtFill, r * 0.96, fh, 40);
        const m = new THREE.Mesh(g, liqMat);
        m.position.y = yBot + fh / 2;
        rootGroup.add(m);
      } else if (solid === "pyramid") {
        const circumR = (w / (2 * Math.sin(Math.PI / sides))) * 0.96;
        const rTop = circumR * (1 - fillFrac);
        const g = new THREE.CylinderGeometry(rTop, circumR, fh, sides);
        const m = new THREE.Mesh(g, liqMat);
        m.position.y = yBot + fh / 2;
        rootGroup.add(m);
      } else if (solid === "sphere") {
        const liqClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), yBot + fh);
        liqMat.clippingPlanes = [liqClip];
        const g = new THREE.SphereGeometry(r * 0.96, 36, 24);
        rootGroup.add(new THREE.Mesh(g, liqMat));
      } else if (solid === "octahedron") {
        const liqClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), -w * 0.62 + w * 1.24 * fillFrac);
        liqMat.clippingPlanes = [liqClip];
        const g = new THREE.OctahedronGeometry(w * 0.6);
        rootGroup.add(new THREE.Mesh(g, liqMat));
      } else if (solid === "compare-third") {
        // Pour 1 full pyramid of liquid into the prism -> fills EXACTLY 1/3 of the prism!
        const sep = 1.15;
        const bw = w * 0.78 * 0.95;
        const prismLiqH = h * (fillFrac / 3);
        const pm = new THREE.Mesh(new THREE.BoxGeometry(bw, prismLiqH, bw), liqMat);
        pm.position.set(-sep, -h / 2 + prismLiqH / 2, 0);
        rootGroup.add(pm);

        const pyrR = (w * 0.78) / Math.SQRT2 * 0.95;
        const pyrH = h * fillFrac;
        const rTop = pyrR * (1 - fillFrac);
        const pg = new THREE.CylinderGeometry(rTop, pyrR, pyrH, 4);
        pg.rotateY(Math.PI / 4);
        const pyM = new THREE.Mesh(pg, liqMat);
        pyM.position.set(sep, -h / 2 + pyrH / 2, 0);
        rootGroup.add(pyM);
      }
    }

    // ResizeObserver for crisp responsive sizing
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    });
    ro.observe(container);

    // Render loop + live RGB XYZ axis projection update
    let rafId = 0;
    let frameCount = 0;
    const invQuat = new THREE.Quaternion();
    const vx = new THREE.Vector3();
    const vy = new THREE.Vector3();
    const vz = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);

      if (frameCount++ % 3 === 0) {
        invQuat.copy(camera.quaternion).invert();
        vx.set(1, 0, 0).applyQuaternion(invQuat);
        vy.set(0, 1, 0).applyQuaternion(invQuat);
        vz.set(0, 0, 1).applyQuaternion(invQuat);
        setAxisProj({
          x: [vx.x * 18, -vx.y * 18],
          y: [vy.x * 18, -vy.y * 18],
          z: [vz.x * 18, -vz.y * 18],
        });
      }
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      disposeObject(scene);
      envRT.dispose();
      renderer.dispose();
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, [solid, norm, mode, xray, sliceFrac, sliceTilt, unfoldAmt, fillFrac]);

  const filledVol =
    solid === "compare-third"
      ? (volInfo.vol / 3) * fillFrac
      : solid === "cone" || solid === "pyramid"
        ? volInfo.vol * (1 - Math.pow(1 - fillFrac, 3))
        : volInfo.vol * fillFrac;

  return (
    <div
      className={`lab-dark-surface relative overflow-hidden rounded-2xl border border-line-strong/90 bg-[#070a12] text-[#f2f4f8] shadow-card ${className}`}
    >
      {/* Top Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.025] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200">
            <Box size={12} aria-hidden="true" />
            {label ?? SOLID_TITLES[solid]}
          </span>
          {euler ? (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10.5px] text-slate-300">
              V={euler.v} · A={euler.e} · F={euler.f} (V−A+F=2)
            </span>
          ) : null}
        </div>

        {/* Camera Presets & Utilities */}
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              ["iso", "Iso"],
              ["front", "Frente"],
              ["top", "Topo"],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCameraPreset(id)}
              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10.5px] font-medium text-slate-300 transition-colors hover:border-indigo-400/50 hover:text-white"
            >
              {text}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setXray((v) => !v)}
            aria-pressed={xray}
            title="Alternar Raio-X translúcido"
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10.5px] font-semibold transition-colors ${
              xray
                ? "border-sky-400/60 bg-sky-500/20 text-sky-200"
                : "border-white/10 bg-white/[0.04] text-slate-300 hover:text-white"
            }`}
          >
            {xray ? <Eye size={11} aria-hidden="true" /> : <EyeOff size={11} aria-hidden="true" />}
            Raio-X
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            title="Alternar rotação automática"
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10.5px] font-semibold transition-colors ${
              autoRotate
                ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                : "border-white/10 bg-white/[0.04] text-slate-300 hover:text-white"
            }`}
          >
            {autoRotate ? <Pause size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}
            Girar
          </button>
        </div>
      </div>

      {/* WebGL 3D Viewport */}
      <div className="relative h-[300px] w-full sm:h-[340px]">
        {webglError ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center text-xs text-slate-300">
            <p className="font-semibold text-indigo-200">Motor WebGL indisponível neste dispositivo</p>
            <p className="mt-1 max-w-xs text-slate-400">
              Use os controles ao lado para calcular volume, áreas e propriedades do sólido.
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            aria-label={`Modelo 3D interativo: ${SOLID_TITLES[solid]}`}
          />
        )}

        {/* RGB XYZ Orientation Triad Gizmo */}
        <svg
          viewBox="-28 -28 56 56"
          className="pointer-events-none absolute bottom-3 left-3 h-12 w-12 select-none"
          aria-hidden="true"
        >
          <line x1="0" y1="0" x2={axisProj.x[0]} y2={axisProj.x[1]} stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
          <text x={axisProj.x[0] * 1.24} y={axisProj.x[1] * 1.24 + 3} fill="#fca5a5" fontSize="8" fontWeight="700" textAnchor="middle">x</text>
          <line x1="0" y1="0" x2={axisProj.y[0]} y2={axisProj.y[1]} stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
          <text x={axisProj.y[0] * 1.24} y={axisProj.y[1] * 1.24 + 3} fill="#6ee7b7" fontSize="8" fontWeight="700" textAnchor="middle">y</text>
          <line x1="0" y1="0" x2={axisProj.z[0]} y2={axisProj.z[1]} stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <text x={axisProj.z[0] * 1.24} y={axisProj.z[1] * 1.24 + 3} fill="#7dd3fc" fontSize="8" fontWeight="700" textAnchor="middle">z</text>
        </svg>

        {/* Floating Zoom & Reset Buttons */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1">
          <button
            type="button"
            onClick={() => zoomStep(0.84)}
            aria-label="Aproximar sólido"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#0d1322]/85 text-slate-200 backdrop-blur transition-colors hover:border-indigo-400 hover:text-white"
          >
            <ZoomIn size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomStep(1.18)}
            aria-label="Afastar sólido"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#0d1322]/85 text-slate-200 backdrop-blur transition-colors hover:border-indigo-400 hover:text-white"
          >
            <ZoomOut size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset("iso")}
            aria-label="Redefinir câmera"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#0d1322]/85 text-slate-200 backdrop-blur transition-colors hover:border-indigo-400 hover:text-white"
          >
            <RotateCcw size={12} aria-hidden="true" />
          </button>
        </div>

        {/* Live Telemetry Pill for Active Mode */}
        {mode === "slice" ? (
          <div className="pointer-events-none absolute left-3 top-3 rounded-xl border border-amber-400/40 bg-[#0b101d]/88 px-3 py-1.5 text-[11px] backdrop-blur">
            <span className="font-semibold text-amber-300">Seção:</span>{" "}
            <span className="text-white">{sliceInfo.shapeName}</span> ·{" "}
            <span className="font-mono text-amber-200">A ≈ {sliceInfo.area.toFixed(1)} u²</span>
          </div>
        ) : mode === "volume" ? (
          <div className="pointer-events-none absolute left-3 top-3 rounded-xl border border-emerald-400/40 bg-[#0b101d]/88 px-3 py-1.5 text-[11px] backdrop-blur">
            <span className="font-semibold text-emerald-300">
              {solid === "compare-third" ? "Transferido (1/3):" : "Preenchido:"}
            </span>{" "}
            <span className="font-mono text-emerald-100">
              {filledVol.toFixed(1)} / {volInfo.vol.toFixed(1)} {volInfo.unitLabel}
            </span>
          </div>
        ) : mode === "unfold" ? (
          <div className="pointer-events-none absolute left-3 top-3 rounded-xl border border-sky-400/40 bg-[#0b101d]/88 px-3 py-1.5 text-[11px] backdrop-blur">
            <span className="font-semibold text-sky-300">
              {solid === "cube" || solid === "prism" || solid === "pyramid" ? "Planificação 3D:" : "Vista Explodida:"}
            </span>{" "}
            <span className="font-mono text-sky-100">{Math.round(unfoldAmt * 100)}%</span>
          </div>
        ) : (
          <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/10 bg-[#0b101d]/75 px-2.5 py-1 text-[10.5px] text-slate-300 backdrop-blur">
            Arraste para girar 360° · Scroll para zoom
          </div>
        )}
      </div>

      {/* Bottom Interactive Dock (Clean wrapping, zero text truncation!) */}
      <div className="border-t border-white/10 bg-white/[0.025] px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Modos do estúdio 3D">
          {(
            [
              { id: "3d", label: "3D", icon: Box },
              { id: "slice", label: "Corte 3D", icon: Scissors },
              {
                id: "unfold",
                label: solid === "cube" || solid === "prism" || solid === "pyramid" ? "Planificar" : "Explodir",
                icon: Layers,
              },
              { id: "volume", label: "Volume", icon: Droplets },
            ] as const
          ).map(({ id, label: tabLabel, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-indigo-400/70 bg-indigo-500/25 text-indigo-100"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                <Icon size={12} aria-hidden="true" />
                {tabLabel}
              </button>
            );
          })}
        </div>

        {/* Contextual Sliders for Slice / Unfold / Volume */}
        {mode === "slice" ? (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-[11px] text-slate-300">
              <span className="flex justify-between">
                <span>Altura do corte (y)</span>
                <span className="font-mono text-amber-200">{Math.round(sliceFrac * 100)}%</span>
              </span>
              <input
                type="range"
                min={0.08}
                max={0.92}
                step={0.02}
                value={sliceFrac}
                onChange={(e) => setSliceFrac(Number(e.target.value))}
                className="mt-1 w-full cursor-pointer accent-amber-400"
              />
            </label>
            <label className="block text-[11px] text-slate-300">
              <span className="flex justify-between">
                <span>Inclinação do plano</span>
                <span className="font-mono text-amber-200">{sliceTilt}°</span>
              </span>
              <input
                type="range"
                min={0}
                max={45}
                step={1}
                value={sliceTilt}
                onChange={(e) => setSliceTilt(Number(e.target.value))}
                className="mt-1 w-full cursor-pointer accent-amber-400"
              />
            </label>
          </div>
        ) : mode === "unfold" ? (
          <label className="mt-3 block text-[11px] text-slate-300">
            <span className="flex justify-between">
              <span>
                {solid === "cube" || solid === "prism" || solid === "pyramid"
                  ? "Abrir faces (Planificação 3D → 2D)"
                  : "Separar camadas (Vista Explodida)"}
              </span>
              <span className="font-mono text-sky-200">{Math.round(unfoldAmt * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={unfoldAmt}
              onChange={(e) => setUnfoldAmt(Number(e.target.value))}
              className="mt-1 w-full cursor-pointer accent-sky-400"
            />
          </label>
        ) : mode === "volume" ? (
          <label className="mt-3 block text-[11px] text-slate-300">
            <span className="flex justify-between">
              <span>
                {solid === "compare-third"
                  ? "Preencher pirâmide e transferir p/ prisma (exatos 1/3)"
                  : "Nível de preenchimento líquido"}
              </span>
              <span className="font-mono text-emerald-200">{Math.round(fillFrac * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={fillFrac}
              onChange={(e) => setFillFrac(Number(e.target.value))}
              className="mt-1 w-full cursor-pointer accent-emerald-400"
            />
          </label>
        ) : null}
      </div>
    </div>
  );
}
