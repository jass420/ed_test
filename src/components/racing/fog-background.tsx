"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const FOG_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FOG_FRAGMENT = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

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
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = rot * p * 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv * 3.0;

    // Mouse influence (subtle pull)
    vec2 mouseOffset = (uMouse - 0.5) * 0.3;
    p += mouseOffset;

    // Animate
    p.x += uTime * 0.04;
    p.y += uTime * 0.02;

    // Layered fog
    float f1 = fbm(p);
    float f2 = fbm(p * 1.5 + vec2(uTime * 0.03, -uTime * 0.02) + f1 * 0.5);
    float f3 = fbm(p * 0.8 + vec2(-uTime * 0.02, uTime * 0.01) + f2 * 0.3);

    float fog = f1 * 0.4 + f2 * 0.35 + f3 * 0.25;

    // Dark base color
    vec3 darkColor = vec3(0.039, 0.027, 0.067); // deep purple-black
    vec3 fogColor1 = vec3(0.106, 0.106, 0.106); // #1b1b1b highlight
    vec3 fogColor2 = vec3(0.08, 0.06, 0.12);    // subtle purple tint

    vec3 col = darkColor;
    col = mix(col, fogColor1, fog * 0.6);
    col = mix(col, fogColor2, f3 * 0.4);

    // Subtle vignette
    float vig = 1.0 - length((uv - 0.5) * 1.2);
    vig = smoothstep(0.0, 0.7, vig);
    col *= 0.7 + 0.3 * vig;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function FogBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.position = "fixed";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.zIndex = "-1";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      },
      vertexShader: FOG_VERTEX,
      fragmentShader: FOG_FRAGMENT,
    });

    scene.add(new THREE.Mesh(geo, mat));

    const startTime = performance.now() / 1000;
    let frameId: number;

    function animate() {
      const t = performance.now() / 1000 - startTime;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uMouse.value.set(mouseRef.current.x, mouseRef.current.y);
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    function onMouseMove(e: MouseEvent) {
      mouseRef.current.x = e.clientX / window.innerWidth;
      mouseRef.current.y = 1 - e.clientY / window.innerHeight;
    }

    function onTouchMove(e: TouchEvent) {
      if (e.touches.length > 0) {
        mouseRef.current.x = e.touches[0].clientX / window.innerWidth;
        mouseRef.current.y = 1 - e.touches[0].clientY / window.innerHeight;
      }
    }

    function onResize() {
      renderer.setSize(window.innerWidth, window.innerHeight);
      mat.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frameId);
      container.removeChild(renderer.domElement);
      renderer.dispose();
      geo.dispose();
      mat.dispose();
    };
  }, []);

  return <div ref={containerRef} className="fixed inset-0 -z-10" />;
}
