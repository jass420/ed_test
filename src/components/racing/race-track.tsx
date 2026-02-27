"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface RaceTrackProps {
  speed: number;
  streak: number;
  showBoost: boolean;
  isPitStop: boolean;
  distance: number;
}

export function RaceTrack({ speed, streak, showBoost, isPitStop, distance }: RaceTrackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Store props in refs so the animation loop reads latest values
  const propsRef = useRef({ speed, streak, showBoost, isPitStop, distance });
  propsRef.current = { speed, streak, showBoost, isPitStop, distance };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const rect = container.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    // --- Renderer ---
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x0a0a1a);

    // --- Scene / Camera ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a1a, 15, 45);

    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
    camera.position.set(0, 3, 6);
    camera.lookAt(0, 0.5, -5);

    // --- Lights ---
    scene.add(new THREE.AmbientLight(0x404060, 1.2));
    const sunLight = new THREE.DirectionalLight(0xffeedd, 1.0);
    sunLight.position.set(5, 10, 5);
    scene.add(sunLight);

    // --- Ground plane ---
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    scene.add(ground);

    // --- Road ---
    const ROAD_SEGMENTS = 30;
    const ROAD_SEG_LEN = 3;
    const roadGeo = new THREE.PlaneGeometry(6, ROAD_SEG_LEN);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x333350, roughness: 0.9 });
    const roadSegments: THREE.Mesh[] = [];

    for (let i = 0; i < ROAD_SEGMENTS; i++) {
      const seg = new THREE.Mesh(roadGeo, roadMat);
      seg.rotation.x = -Math.PI / 2;
      seg.position.y = 0;
      seg.position.z = -i * ROAD_SEG_LEN;
      scene.add(seg);
      roadSegments.push(seg);
    }

    // --- Road markings (center dashes) ---
    const dashGeo = new THREE.PlaneGeometry(0.1, 1.2);
    const dashMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0x332200 });
    const dashes: THREE.Mesh[] = [];
    for (let i = 0; i < ROAD_SEGMENTS * 2; i++) {
      const dash = new THREE.Mesh(dashGeo, dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.y = 0.005;
      dash.position.z = -i * ROAD_SEG_LEN / 2;
      scene.add(dash);
      dashes.push(dash);
    }

    // --- Edge lines ---
    const edgeGeo = new THREE.PlaneGeometry(0.08, ROAD_SEG_LEN);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x222222 });
    const edges: THREE.Mesh[] = [];
    for (let i = 0; i < ROAD_SEGMENTS; i++) {
      for (const side of [-1, 1]) {
        const edge = new THREE.Mesh(edgeGeo, edgeMat);
        edge.rotation.x = -Math.PI / 2;
        edge.position.set(side * 2.9, 0.005, -i * ROAD_SEG_LEN);
        scene.add(edge);
        edges.push(edge);
      }
    }

    // --- Barriers (low-poly boxes along road edges) ---
    const barrierGeo = new THREE.BoxGeometry(0.3, 0.4, 1.5);
    const barrierMat1 = new THREE.MeshStandardMaterial({ color: 0xdc2626 });
    const barrierMat2 = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const barriers: THREE.Mesh[] = [];
    for (let i = 0; i < ROAD_SEGMENTS; i++) {
      for (const side of [-1, 1]) {
        const mat = i % 2 === 0 ? barrierMat1 : barrierMat2;
        const barrier = new THREE.Mesh(barrierGeo, mat);
        barrier.position.set(side * 3.3, 0.2, -i * ROAD_SEG_LEN);
        scene.add(barrier);
        barriers.push(barrier);
      }
    }

    // --- Car (low-poly box) ---
    const carGroup = new THREE.Group();

    // Body
    const bodyGeo = new THREE.BoxGeometry(1.0, 0.35, 2.0);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.3, roughness: 0.5 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.3;
    carGroup.add(body);

    // Cockpit
    const cockpitGeo = new THREE.BoxGeometry(0.6, 0.25, 0.8);
    const cockpitMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.5 });
    const cockpit = new THREE.Mesh(cockpitGeo, cockpitMat);
    cockpit.position.set(0, 0.55, -0.2);
    carGroup.add(cockpit);

    // Stripe
    const stripeGeo = new THREE.BoxGeometry(0.12, 0.36, 2.01);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x332200 });
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.y = 0.3;
    carGroup.add(stripe);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.12, 8);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const wheelPositions = [
      [-0.55, 0.15, 0.6],
      [0.55, 0.15, 0.6],
      [-0.55, 0.15, -0.6],
      [0.55, 0.15, -0.6],
    ];
    const wheels: THREE.Mesh[] = [];
    wheelPositions.forEach(([x, y, z]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, y, z);
      carGroup.add(wheel);
      wheels.push(wheel);
    });

    carGroup.position.set(0, 0, 2);
    scene.add(carGroup);

    // --- Exhaust / boost particles ---
    const PARTICLE_COUNT = 40;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
    const particleSizes = new Float32Array(PARTICLE_COUNT);
    const particleLife = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particlePositions[i * 3] = 0;
      particlePositions[i * 3 + 1] = -10; // hidden below
      particlePositions[i * 3 + 2] = 0;
      particleSizes[i] = 0;
      particleLife[i] = 0;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute("size", new THREE.BufferAttribute(particleSizes, 1));

    const particleMat = new THREE.PointsMaterial({
      color: 0xff6600,
      size: 0.15,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- Collectibles (3D coins and flags) ---
    const collectibles: {
      mesh: THREE.Mesh;
      worldZ: number;
      type: "coin" | "flag";
      collected: boolean;
    }[] = [];

    const coinGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.05, 12);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0x553300,
      metalness: 0.8,
      roughness: 0.2,
    });

    const flagPoleGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6);
    const flagPoleMat = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const flagClothGeo = new THREE.PlaneGeometry(0.4, 0.25);
    const flagClothMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      emissive: 0x330000,
    });

    function spawnCollectible(zPos: number) {
      const type = Math.random() > 0.5 ? "coin" : "flag";
      const lane = (Math.random() - 0.5) * 3;

      if (type === "coin") {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.position.set(lane, 0.5, zPos);
        coin.rotation.x = Math.PI / 2;
        scene.add(coin);
        collectibles.push({ mesh: coin, worldZ: zPos, type, collected: false });
      } else {
        const group = new THREE.Group();
        const pole = new THREE.Mesh(flagPoleGeo, flagPoleMat);
        pole.position.y = 0.4;
        group.add(pole);
        const cloth = new THREE.Mesh(flagClothGeo, flagClothMat);
        cloth.position.set(0.2, 0.7, 0);
        group.add(cloth);
        group.position.set(lane, 0, zPos);
        scene.add(group);
        collectibles.push({ mesh: group as unknown as THREE.Mesh, worldZ: zPos, type, collected: false });
      }
    }

    // Pre-spawn some collectibles
    for (let i = 0; i < 20; i++) {
      spawnCollectible(-i * 8 - 10);
    }

    // --- Streak text sprite ---
    function makeStreakSprite(streakVal: number): THREE.Sprite {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 48;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.roundRect(0, 0, 128, 48, 16);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${streakVal}x streak!`, 64, 24);
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(1.2, 0.45, 1);
      return sprite;
    }

    let streakSprite: THREE.Sprite | null = null;

    // --- HUD overlay (2D canvas on top) ---
    const hudCanvas = document.createElement("canvas");
    hudCanvas.style.position = "absolute";
    hudCanvas.style.inset = "0";
    hudCanvas.style.width = "100%";
    hudCanvas.style.height = "100%";
    hudCanvas.style.pointerEvents = "none";
    container.appendChild(hudCanvas);

    function resizeHud() {
      const r = container!.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      hudCanvas.width = Math.floor(r.width * dpr);
      hudCanvas.height = Math.floor(r.height * dpr);
      const ctx = hudCanvas.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeHud();

    function drawHud() {
      const r = container!.getBoundingClientRect();
      const hw = r.width;
      const hh = r.height;
      const ctx = hudCanvas.getContext("2d")!;
      ctx.clearRect(0, 0, hw, hh);

      const p = propsRef.current;

      // Speed
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.beginPath();
      ctx.roundRect(hw - 90, 8, 82, 28, 6);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(p.speed)} MPH`, hw - 14, 22);

      // DRS
      if (p.showBoost) {
        ctx.fillStyle = "#a855f7";
        ctx.beginPath();
        ctx.roundRect(hw - 90, 40, 82, 22, 6);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("DRS ACTIVE", hw - 49, 51);
      }

      // Pit stop
      if (p.isPitStop) {
        ctx.fillStyle = "rgba(234,179,8,0.9)";
        ctx.beginPath();
        ctx.roundRect(hw / 2 - 50, hh / 2 - 14, 100, 28, 8);
        ctx.fill();
        ctx.fillStyle = "#000";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("PIT STOP", hw / 2, hh / 2);
      }
    }

    // --- Animation loop ---
    let frameId: number;
    const startTime = performance.now() / 1000;
    let lastSpawnZ = -20 * 8 - 10;

    function animate() {
      const t = performance.now() / 1000 - startTime;
      const p = propsRef.current;
      const scrollZ = p.distance * 0.3;

      // Scroll road
      const totalLen = ROAD_SEGMENTS * ROAD_SEG_LEN;
      roadSegments.forEach((seg, i) => {
        let z = -i * ROAD_SEG_LEN + (scrollZ % totalLen);
        if (z > ROAD_SEG_LEN) z -= totalLen;
        seg.position.z = z;
      });

      dashes.forEach((dash, i) => {
        let z = -i * ROAD_SEG_LEN / 2 + (scrollZ % totalLen);
        if (z > ROAD_SEG_LEN) z -= totalLen;
        dash.position.z = z;
      });

      edges.forEach((edge, i) => {
        const segIdx = Math.floor(i / 2);
        let z = -segIdx * ROAD_SEG_LEN + (scrollZ % totalLen);
        if (z > ROAD_SEG_LEN) z -= totalLen;
        edge.position.z = z;
      });

      barriers.forEach((barrier, i) => {
        const segIdx = Math.floor(i / 2);
        let z = -segIdx * ROAD_SEG_LEN + (scrollZ % totalLen);
        if (z > ROAD_SEG_LEN) z -= totalLen;
        barrier.position.z = z;
      });

      // Car vibration
      const vib = p.speed > 5 ? (Math.sin(t * 60) * 0.01 * p.speed) / 100 : 0;
      carGroup.position.y = vib;
      carGroup.position.x = Math.sin(t * 0.5) * 0.05;

      // Wheel spin
      wheels.forEach((wheel) => {
        wheel.rotation.x += (p.speed / 100) * 0.3;
      });

      // Exhaust particles
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (particleLife[i] <= 0) {
          if (p.speed > 10 && Math.random() < (p.showBoost ? 0.5 : 0.15)) {
            positions[i * 3] = carGroup.position.x + (Math.random() - 0.5) * 0.2;
            positions[i * 3 + 1] = 0.3 + (Math.random() - 0.5) * 0.1;
            positions[i * 3 + 2] = carGroup.position.z + 1.1;
            particleLife[i] = 1;
          }
        } else {
          particleLife[i] -= p.showBoost ? 0.02 : 0.04;
          positions[i * 3 + 2] += 0.1;
          positions[i * 3 + 1] += 0.01;
          if (particleLife[i] <= 0) {
            positions[i * 3 + 1] = -10;
          }
        }
      }
      particleGeo.attributes.position.needsUpdate = true;
      particleMat.color.set(p.showBoost ? 0xff4400 : 0x888888);
      particleMat.opacity = p.showBoost ? 0.9 : 0.4;
      particleMat.size = p.showBoost ? 0.2 : 0.1;

      // Collectibles scroll & animate
      collectibles.forEach((c) => {
        const relZ = c.worldZ + scrollZ;
        c.mesh.position.z = relZ;

        if (!c.collected) {
          // Animate
          if (c.type === "coin") {
            c.mesh.rotation.z = t * 2;
            c.mesh.position.y = 0.5 + Math.sin(t * 3 + c.worldZ) * 0.1;
          }
          // Collection check
          if (relZ > 1 && relZ < 3 && Math.abs(c.mesh.position.x) < 1.5) {
            c.collected = true;
            c.mesh.visible = false;
          }
        }
      });

      // Spawn more collectibles as we travel
      const frontZ = -scrollZ - 60;
      while (lastSpawnZ > frontZ) {
        lastSpawnZ -= 6 + Math.random() * 4;
        spawnCollectible(lastSpawnZ);
      }

      // Streak sprite
      if (p.streak >= 2) {
        if (!streakSprite) {
          streakSprite = makeStreakSprite(p.streak);
          scene.add(streakSprite);
        }
        streakSprite.position.set(carGroup.position.x, 1.3, carGroup.position.z);
        // Update text if streak changed
        if (streakSprite.material.map) {
          const c = document.createElement("canvas");
          c.width = 128;
          c.height = 48;
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.roundRect(0, 0, 128, 48, 16);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.font = "bold 24px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${p.streak}x streak!`, 64, 24);
          streakSprite.material.map.image = c;
          streakSprite.material.map.needsUpdate = true;
        }
      } else if (streakSprite) {
        scene.remove(streakSprite);
        streakSprite.material.dispose();
        streakSprite = null;
      }

      // Camera subtle sway
      camera.position.x = Math.sin(t * 0.3) * 0.15;

      renderer.render(scene, camera);
      drawHud();
      frameId = requestAnimationFrame(animate);
    }
    animate();

    // Resize handler
    function onResize() {
      const r = container!.getBoundingClientRect();
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      renderer.setSize(r.width, r.height);
      resizeHud();
    }
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frameId);
      container!.removeChild(hudCanvas);
      renderer.dispose();
      // Dispose geometries and materials
      [groundGeo, roadGeo, dashGeo, edgeGeo, barrierGeo, bodyGeo, cockpitGeo,
       stripeGeo, wheelGeo, particleGeo, coinGeo, flagPoleGeo, flagClothGeo].forEach(g => g.dispose());
      [groundMat, roadMat, dashMat, edgeMat, barrierMat1, barrierMat2,
       bodyMat, cockpitMat, stripeMat, wheelMat, particleMat, coinMat,
       flagPoleMat, flagClothMat].forEach(m => m.dispose());
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-40 sm:h-52 rounded-xl overflow-hidden border border-gray-700">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
