"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";

interface SmokeRevealProps {
  children: React.ReactNode;
  text: string;
  title: string;
  onRevealed: () => void;
  revealThreshold?: number;
}

const MASK_SIZE = 1024;

const SMOKE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SMOKE_FRAGMENT = `
  varying vec2 vUv;
  uniform float uTime;
  uniform sampler2D uMask;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float mask = texture2D(uMask, vUv).r;
    vec2 p = vUv * 3.5;
    p.x += uTime * 0.08;
    p.y += sin(uTime * 0.35) * 0.02;

    float n = fbm(p + fbm(p * 1.7));
    float smoke = smoothstep(0.35, 0.75, n);

    float edge = smoothstep(0.0, 0.06, vUv.x) *
                 smoothstep(0.0, 0.06, vUv.y) *
                 smoothstep(0.0, 0.06, 1.0 - vUv.x) *
                 smoothstep(0.0, 0.06, 1.0 - vUv.y);

    float alpha = smoke * (1.0 - mask) * 0.94 * edge;
    vec3 col = mix(vec3(0.06, 0.07, 0.09), vec3(0.2, 0.21, 0.25), smoke);

    gl_FragColor = vec4(col, alpha);
  }
`;

function makeTextTexture(
  title: string,
  text: string,
  renderer: THREE.WebGLRenderer,
  width = 1024,
  height = 512
) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d")!;

  // Background
  ctx.fillStyle = "rgba(10,12,18,1)";
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, 24);
  ctx.fill();

  // Border glow
  ctx.strokeStyle = "rgba(80,160,255,0.6)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, width - 16, height - 16, 20);
  ctx.stroke();

  // Title
  ctx.fillStyle = "rgba(239,68,68,0.9)";
  ctx.font = "bold 32px system-ui, -apple-system, sans-serif";
  ctx.textBaseline = "top";
  ctx.fillText(title.toUpperCase(), 48, 32);

  // Divider
  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(48, 72);
  ctx.lineTo(width - 48, 72);
  ctx.stroke();

  // Text
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "26px system-ui, -apple-system, sans-serif";

  const padding = 48;
  const maxWidth = width - padding * 2;
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";

  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  let y = 90;
  for (const l of lines) {
    ctx.fillText(l, padding, y);
    y += 36;
    if (y > height - padding) break;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function SmokeReveal({
  children,
  text,
  title,
  onRevealed,
  revealThreshold = 0.45,
}: SmokeRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    smokeMat: THREE.ShaderMaterial;
    panel: THREE.Mesh;
    smoke: THREE.Mesh;
    maskCtx: CanvasRenderingContext2D;
    maskTex: THREE.CanvasTexture;
    startTime: number;
    raycaster: THREE.Raycaster;
    mouse: THREE.Vector2;
    totalPainted: number;
  } | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [revealPercent, setRevealPercent] = useState(0);
  const paintingRef = useRef(false);
  const revealedRef = useRef(false);
  const onRevealedRef = useRef(onRevealed);
  onRevealedRef.current = onRevealed;

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const rect = container.getBoundingClientRect();
    const w = rect.width;
    const h = Math.max(200, rect.height);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 4);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dir = new THREE.DirectionalLight(0xffffff, 0.6);
    dir.position.set(2, 3, 4);
    scene.add(dir);

    // Aspect-matched panel
    const aspect = w / h;
    const panelW = 3.2;
    const panelH = panelW / aspect;

    // Text texture
    const texW = 1024;
    const texH = Math.round(texW / aspect);
    const textTex = makeTextTexture(title, text, renderer, texW, texH);

    const panelGeo = new THREE.PlaneGeometry(panelW, panelH);
    const panelMat = new THREE.MeshStandardMaterial({
      map: textTex,
      roughness: 0.8,
      metalness: 0.1,
    });
    const panel = new THREE.Mesh(panelGeo, panelMat);
    scene.add(panel);

    // Mask canvas
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = MASK_SIZE;
    maskCanvas.height = MASK_SIZE;
    const maskCtx = maskCanvas.getContext("2d")!;
    maskCtx.fillStyle = "black";
    maskCtx.fillRect(0, 0, MASK_SIZE, MASK_SIZE);

    const maskTex = new THREE.CanvasTexture(maskCanvas);
    maskTex.minFilter = THREE.LinearFilter;
    maskTex.magFilter = THREE.LinearFilter;

    // Smoke shader plane
    const smokeGeo = new THREE.PlaneGeometry(panelW, panelH);
    const smokeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uMask: { value: maskTex },
      },
      vertexShader: SMOKE_VERTEX,
      fragmentShader: SMOKE_FRAGMENT,
    });

    const smokeMesh = new THREE.Mesh(smokeGeo, smokeMat);
    smokeMesh.position.z = 0.01;
    scene.add(smokeMesh);

    const startTime = performance.now() / 1000;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    sceneRef.current = {
      renderer,
      scene,
      camera,
      smokeMat,
      panel,
      smoke: smokeMesh,
      maskCtx,
      maskTex,
      startTime,
      raycaster,
      mouse,
      totalPainted: 0,
    };

    // Animation loop
    let frameId: number;
    function animate() {
      const s = sceneRef.current;
      if (!s) return;
      const t = performance.now() / 1000 - s.startTime;
      s.smokeMat.uniforms.uTime.value = t;

      // Subtle floating
      s.panel.rotation.x = Math.sin(t * 0.35) * 0.02;
      s.panel.rotation.y = Math.sin(t * 0.25) * 0.02;
      s.smoke.rotation.copy(s.panel.rotation);

      s.renderer.render(s.scene, s.camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    // Resize
    function onResize() {
      const s = sceneRef.current;
      if (!s || !container) return;
      const r = container.getBoundingClientRect();
      s.camera.aspect = r.width / r.height;
      s.camera.updateProjectionMatrix();
      s.renderer.setSize(r.width, Math.max(200, r.height));
    }
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frameId);
      renderer.dispose();
      panelGeo.dispose();
      panelMat.dispose();
      smokeGeo.dispose();
      smokeMat.dispose();
      textTex.dispose();
      maskTex.dispose();
    };
  }, [text, title]);

  const paintAtUV = useCallback(
    (uv: THREE.Vector2) => {
      const s = sceneRef.current;
      if (!s || revealedRef.current) return;

      const x = uv.x * MASK_SIZE;
      const y = (1 - uv.y) * MASK_SIZE;
      const brushR = 55;

      s.maskCtx.save();
      s.maskCtx.globalCompositeOperation = "lighter";
      const g = s.maskCtx.createRadialGradient(x, y, 0, x, y, brushR);
      g.addColorStop(0.0, "rgba(255,255,255,0.85)");
      g.addColorStop(1.0, "rgba(255,255,255,0.0)");
      s.maskCtx.fillStyle = g;
      s.maskCtx.beginPath();
      s.maskCtx.arc(x, y, brushR, 0, Math.PI * 2);
      s.maskCtx.fill();
      s.maskCtx.restore();

      s.maskTex.needsUpdate = true;

      // Track reveal progress
      s.totalPainted += 1;
      const total = (MASK_SIZE / 20) * (MASK_SIZE / 20); // rough grid
      const pct = Math.min(100, Math.round((s.totalPainted / total) * 300));
      setRevealPercent(pct);

      if (pct >= revealThreshold * 100 && !revealedRef.current) {
        revealedRef.current = true;
        setRevealed(true);
        onRevealedRef.current();
      }
    },
    [revealThreshold]
  );

  const handlePointer = useCallback(
    (e: React.PointerEvent) => {
      const s = sceneRef.current;
      if (!s || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      s.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      s.mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      s.raycaster.setFromCamera(s.mouse, s.camera);
      const hits = s.raycaster.intersectObject(s.smoke, false);
      if (hits.length > 0 && hits[0].uv) {
        paintAtUV(hits[0].uv);
      }
    },
    [paintAtUV]
  );

  return (
    <div className="relative" ref={containerRef}>
      {/* Hidden children for layout sizing — shown when revealed */}
      <div className={`transition-opacity duration-700 ${revealed ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        {children}
      </div>

      {/* Three.js canvas overlay */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full rounded-2xl touch-none transition-opacity duration-1000 ${
          revealed ? "opacity-0 pointer-events-none" : ""
        }`}
        style={{ cursor: revealed ? "default" : "crosshair" }}
        onPointerDown={(e) => {
          paintingRef.current = true;
          handlePointer(e);
        }}
        onPointerMove={(e) => {
          if (paintingRef.current) handlePointer(e);
        }}
        onPointerUp={() => {
          paintingRef.current = false;
        }}
        onPointerLeave={() => {
          paintingRef.current = false;
        }}
      />

      {/* Progress indicator */}
      {!revealed && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 text-white text-sm px-4 py-2 rounded-full backdrop-blur-sm pointer-events-none border border-gray-700">
          Wipe the smoke to reveal! ({Math.min(100, revealPercent)}%)
        </div>
      )}
    </div>
  );
}
