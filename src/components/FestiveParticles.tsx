import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

interface BurstParticle {
  active: boolean;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  colorRgb: string;
}

interface SparkEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  colorRgb: string;
}

// Controlled festival palette: Soft White, Champagne, Sapphire Blue, Festive Orange
const BURST_PALETTE: readonly string[] = [
  "255, 255, 255", // Crisp White
  "244, 197, 66",  // Warm Champagne
  "29, 78, 216",   // Royal Cobalt Blue
  "251, 146, 60",  // Festive Orange
];

/**
 * Lightweight pooled Canvas 2D fireworks + ambient spark engine restricted to the Hero.
 * Features object pooling (zero per-frame allocations), delta-time physics, viewport
 * scroll culling, visibility pause, reduced-motion respect, and restrained bursts framing
 * the left/right sky edges so centered typography stays clear and effortless to read.
 */
const FestiveParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    if (!isHomePage) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    if (motionQuery?.matches) return;

    let animId = 0;
    let isRunning = false;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let lastTimestamp = 0;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    // Pre-allocated Object Pool for Burst Particles (no frame-loop heap allocations)
    const POOL_SIZE = isMobile ? 90 : 210;
    const particlePool: BurstParticle[] = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      prevX: 0,
      prevY: 0,
      vx: 0,
      vy: 0,
      alpha: 0,
      decay: 0.015,
      size: 1.5,
      colorRgb: BURST_PALETTE[1],
    }));

    // Pre-allocated Ambient Spark Embers
    const EMBER_COUNT = isMobile ? 16 : 34;
    const embers: SparkEmber[] = Array.from({ length: EMBER_COUNT }, () => ({
      x: isMobile
        ? Math.random() * width
        : width * (0.48 + Math.random() * 0.5),
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -(0.12 + Math.random() * 0.26),
      size: 0.9 + Math.random() * 1.7,
      baseAlpha: 0.2 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.025,
      colorRgb: Math.random() > 0.35 ? BURST_PALETTE[1] : BURST_PALETTE[2],
    }));

    let nextBurstTimerMs = 700;

    const spawnBurst = () => {
      // Position bursts on the right side sky on desktop (to pair with right-aligned hero content & left artwork)
      const cx = isMobile
        ? width * (0.2 + Math.random() * 0.65)
        : width * (0.56 + Math.random() * 0.34);
      const cy = height * (0.14 + Math.random() * 0.36);

      const primaryColor = BURST_PALETTE[Math.floor(Math.random() * BURST_PALETTE.length)];
      const secondaryColor = Math.random() < 0.5 ? BURST_PALETTE[0] : BURST_PALETTE[1];
      const count = isMobile ? 22 : 38;
      let spawned = 0;

      for (let i = 0; i < POOL_SIZE && spawned < count; i++) {
        const p = particlePool[i];
        if (!p.active) {
          const angle = (Math.PI * 2 * spawned) / count + (Math.random() - 0.5) * 0.2;
          const speed = (1.4 + Math.random() * 2.4) * (isMobile ? 0.78 : 1);
          p.active = true;
          p.x = cx;
          p.y = cy;
          p.prevX = cx;
          p.prevY = cy;
          p.vx = Math.cos(angle) * speed;
          p.vy = Math.sin(angle) * speed - 0.25;
          p.alpha = 0.75 + Math.random() * 0.2;
          p.decay = 0.011 + Math.random() * 0.009;
          p.size = 1.0 + Math.random() * 1.4;
          p.colorRgb = spawned % 3 === 0 ? secondaryColor : primaryColor;
          spawned++;
        }
      }
    };

    const tick = (now: number) => {
      if (!isHeroVisible || !isTabVisible) {
        isRunning = false;
        return;
      }

      const rawDelta = lastTimestamp ? now - lastTimestamp : 16.67;
      lastTimestamp = now;
      const dt = Math.min(rawDelta / 16.667, 2.5);

      ctx.clearRect(0, 0, width, height);

      // Gentle ambient embers
      for (let i = 0; i < EMBER_COUNT; i++) {
        const e = embers[i];
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.phase += e.twinkleSpeed * dt;

        if (e.y < -10) {
          e.y = height + 10;
          e.x = isMobile
            ? Math.random() * width
            : width * (0.48 + Math.random() * 0.5);
        }
        const minX = isMobile ? -10 : width * 0.45;
        if (e.x < minX) e.x = width + 10;
        if (e.x > width + 10) e.x = minX;

        const twinkle = 0.55 + 0.45 * Math.sin(e.phase);
        const alpha = e.baseAlpha * twinkle;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${e.colorRgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Trigger next subtle burst on natural staggered interval
      nextBurstTimerMs -= rawDelta;
      if (nextBurstTimerMs <= 0) {
        spawnBurst();
        nextBurstTimerMs = (isMobile ? 2400 : 1550) + Math.random() * 1900;
      }

      // Update & render pooled fireworks burst trajectories
      const drag = Math.pow(0.972, dt);
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = particlePool[i];
        if (!p.active) continue;

        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= drag;
        p.vy = p.vy * drag + 0.036 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.02) {
          p.active = false;
          continue;
        }

        // Delicate curved trajectory trail
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.55).toFixed(3)})`;
        ctx.lineWidth = p.size * 0.9;
        ctx.lineCap = "round";
        ctx.stroke();

        // Glowing spark head
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.colorRgb}, ${p.alpha.toFixed(3)})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!isRunning && isHeroVisible && isTabVisible) {
        isRunning = true;
        lastTimestamp = performance.now();
        animId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (isRunning) {
        cancelAnimationFrame(animId);
        isRunning = false;
      }
    };

    const onScroll = () => {
      const nowVisible = window.scrollY < height * 0.92;
      if (nowVisible !== isHeroVisible) {
        isHeroVisible = nowVisible;
        if (isHeroVisible) startLoop();
        else stopLoop();
      }
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isHeroVisible) startLoop();
      else stopLoop();
    };

    startLoop();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncCanvasSize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopLoop();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncCanvasSize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isHomePage]);

  if (!isHomePage) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[6]"
    />
  );
};

export default FestiveParticles;
