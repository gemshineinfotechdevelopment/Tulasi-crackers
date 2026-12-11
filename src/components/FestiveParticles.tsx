import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

interface Point {
  x: number;
  y: number;
}

type BurstPattern = "chrysanthemum" | "willow" | "ring" | "peony" | "palm";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondaryColor: string;
  pattern: BurstPattern;
  scale: number;
  trail: Point[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  drag: number;
  gravity: number;
  size: number;
  color: string;
  twinkle: boolean;
  trail: Point[];
  maxTrail: number;
}

interface GoldenGlitter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  phase: number;
  swaySpeed: number;
  color: string;
}

interface BurstFlash {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

// Vibrant Diwali color palette: Red, Blue, Gold, Green, Purple, Pink, Orange
const FIREWORK_COLORS: readonly string[] = [
  "239, 35, 60",    // Vibrant Red
  "37, 99, 235",    // Royal Blue
  "14, 165, 233",   // Electric Sky Blue
  "245, 178, 15",   // Rich Gold
  "16, 185, 129",   // Emerald Green
  "147, 51, 234",   // Vivid Purple
  "236, 72, 153",   // Festive Pink
  "249, 115, 22",   // Bright Orange
];

const GOLD_GLITTER_COLORS: readonly string[] = [
  "245, 180, 18",
  "234, 179, 8",
  "251, 191, 36",
  "217, 119, 6",
];

const BURST_PATTERNS: readonly BurstPattern[] = [
  "chrysanthemum",
  "willow",
  "ring",
  "peony",
  "palm",
];

const pickRandom = <T,>(arr: readonly T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

/**
 * Full-viewport HTML5 Canvas fireworks celebration backdrop.
 * Launches colorful sky-shots from the bottom with trailing sparks, 5 distinct
 * explosion patterns, and lingering golden glitter shimmer. Runs non-intrusively
 * with pointer-events: none and respects prefers-reduced-motion.
 */
const FestiveParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdminRoute) return;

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
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isMobile = width < 768;

    const syncCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const glitters: GoldenGlitter[] = [];
    const flashes: BurstFlash[] = [];

    const maxSparks = () => (isMobile ? 240 : 480);
    const maxGlitters = () => (isMobile ? 90 : 180);

    const spawnGlitterShower = (x: number, y: number, count: number, spread: number) => {
      if (glitters.length > maxGlitters()) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.35 + Math.random() * 1.65) * spread;
        glitters.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.3,
          alpha: 0.9 + Math.random() * 0.1,
          decay: 0.0045 + Math.random() * 0.0045,
          size: 1.4 + Math.random() * 2.1,
          phase: Math.random() * Math.PI * 2,
          swaySpeed: 0.06 + Math.random() * 0.06,
          color: pickRandom(GOLD_GLITTER_COLORS),
        });
      }
    };

    const spawnRocket = (preferredXRatio?: number) => {
      const startX =
        preferredXRatio !== undefined
          ? width * preferredXRatio
          : width * (0.08 + Math.random() * 0.84);
      const targetY = height * (0.11 + Math.random() * 0.34);
      const speedY = -(7.6 + Math.random() * 3.8);
      const primaryColor = pickRandom(FIREWORK_COLORS);
      let secondaryColor = pickRandom(FIREWORK_COLORS);
      if (secondaryColor === primaryColor) {
        secondaryColor = pickRandom(FIREWORK_COLORS);
      }

      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.8,
        vy: speedY,
        targetY,
        color: primaryColor,
        secondaryColor,
        pattern: pickRandom(BURST_PATTERNS),
        scale: (isMobile ? 0.78 : 0.92) + Math.random() * 0.42,
        trail: [],
      });
    };

    const pushSpark = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      color: string,
      opts: {
        size?: number;
        decay?: number;
        drag?: number;
        gravity?: number;
        maxTrail?: number;
        twinkle?: boolean;
      } = {}
    ) => {
      if (sparks.length > maxSparks()) return;
      sparks.push({
        x,
        y,
        vx,
        vy,
        alpha: 1,
        decay: opts.decay ?? 0.011 + Math.random() * 0.009,
        drag: opts.drag ?? 0.962,
        gravity: opts.gravity ?? 0.044,
        size: opts.size ?? 1.8 + Math.random() * 2.0,
        color,
        twinkle: opts.twinkle ?? Math.random() > 0.35,
        trail: [],
        maxTrail: opts.maxTrail ?? 5,
      });
    };

    const explode = (r: Rocket) => {
      const { x, y, color, secondaryColor, pattern, scale } = r;

      flashes.push({
        x,
        y,
        radius: 8,
        maxRadius: (isMobile ? 44 : 68) * scale,
        alpha: 0.75,
        color,
      });

      const baseSpeed = (isMobile ? 2.7 : 3.7) * scale;

      if (pattern === "ring") {
        const outerCount = isMobile ? 24 : 36;
        const innerCount = isMobile ? 14 : 20;
        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount;
          const speed = baseSpeed * (0.95 + Math.random() * 0.1);
          pushSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, color, {
            size: 2.2 * scale,
            decay: 0.012,
            maxTrail: 5,
          });
        }
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount + 0.15;
          const speed = baseSpeed * 0.56;
          pushSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, secondaryColor, {
            size: 1.9 * scale,
            decay: 0.014,
            maxTrail: 4,
          });
        }
        spawnGlitterShower(x, y, isMobile ? 12 : 20, scale);
      } else if (pattern === "willow") {
        const count = isMobile ? 24 : 38;
        const willowGold = GOLD_GLITTER_COLORS[0];
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
          const speed = (0.45 + Math.random() * 0.7) * baseSpeed;
          const sparkCol = i % 3 === 0 ? color : willowGold;
          pushSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, sparkCol, {
            size: 2.0 * scale,
            decay: 0.0075 + Math.random() * 0.005,
            drag: 0.955,
            gravity: 0.068,
            maxTrail: 7,
            twinkle: true,
          });
        }
        spawnGlitterShower(x, y, isMobile ? 18 : 28, scale * 1.15);
      } else if (pattern === "palm") {
        const arms = isMobile ? 9 : 13;
        for (let a = 0; a < arms; a++) {
          const baseAngle = (Math.PI * 2 * a) / arms + (Math.random() - 0.5) * 0.18;
          const armColor = a % 2 === 0 ? color : secondaryColor;
          for (let j = 0; j < 3; j++) {
            const jitter = (Math.random() - 0.5) * 0.14;
            const speed = baseSpeed * (0.65 + j * 0.24);
            pushSpark(
              x,
              y,
              Math.cos(baseAngle + jitter) * speed,
              Math.sin(baseAngle + jitter) * speed,
              armColor,
              {
                size: (2.6 - j * 0.3) * scale,
                decay: 0.01 + Math.random() * 0.006,
                maxTrail: 6,
              }
            );
          }
        }
        spawnGlitterShower(x, y, isMobile ? 14 : 24, scale);
      } else if (pattern === "chrysanthemum") {
        const count = isMobile ? 28 : 44;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = (0.55 + Math.random() * 0.65) * baseSpeed;
          const col = i % 4 === 0 ? secondaryColor : color;
          pushSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, col, {
            size: (1.9 + Math.random() * 1.2) * scale,
            decay: 0.01 + Math.random() * 0.007,
            maxTrail: 6,
          });
        }
        spawnGlitterShower(x, y, isMobile ? 12 : 22, scale);
      } else {
        // Multi-color peony starburst
        const count = isMobile ? 26 : 42;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.24;
          const speed = (0.35 + Math.random() * 0.85) * baseSpeed;
          const rainbowCol = pickRandom(FIREWORK_COLORS);
          pushSpark(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, rainbowCol, {
            size: (1.8 + Math.random() * 1.4) * scale,
            decay: 0.011 + Math.random() * 0.008,
            maxTrail: 5,
            twinkle: true,
          });
        }
        spawnGlitterShower(x, y, isMobile ? 16 : 26, scale * 1.1);
      }
    };

    // Opening celebratory burst salvo when website opens
    spawnRocket(0.24);
    const introTimer1 = window.setTimeout(() => spawnRocket(0.76), 340);
    const introTimer2 = !isMobile ? window.setTimeout(() => spawnRocket(0.5), 720) : 0;

    let lastFrame = performance.now();
    let lastSpawn = performance.now();
    let paused = document.visibilityState === "hidden";

    const handleVisibility = () => {
      paused = document.visibilityState === "hidden";
      if (!paused) {
        lastFrame = performance.now();
        lastSpawn = performance.now();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        window.cancelAnimationFrame(animId);
        ctx.clearRect(0, 0, width, height);
      }
    };

    window.addEventListener("resize", syncCanvasSize);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery?.addEventListener?.("change", handleMotionChange);

    const render = (now: number) => {
      animId = window.requestAnimationFrame(render);
      if (paused) return;

      const dt = Math.min((now - lastFrame) / 16.667, 2.5);
      lastFrame = now;

      const spawnInterval = isMobile ? 1950 : 1250;
      if (now - lastSpawn >= spawnInterval) {
        spawnRocket();
        if (!isMobile && Math.random() > 0.65) {
          window.setTimeout(() => {
            if (!paused) spawnRocket();
          }, 220);
        }
        lastSpawn = now;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Burst flash halos
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.alpha -= 0.045 * dt;
        f.radius = Math.min(f.maxRadius, f.radius + 2.1 * dt);
        if (f.alpha <= 0.02) {
          flashes.splice(i, 1);
          continue;
        }
        const halo = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        halo.addColorStop(0, `rgba(255, 224, 130, ${f.alpha * 0.45})`);
        halo.addColorStop(0.45, `rgba(${f.color}, ${f.alpha * 0.35})`);
        halo.addColorStop(1, `rgba(${f.color}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Ascending firework rockets with glowing trails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 14) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy *= Math.pow(0.986, dt);

        // Emit subtle golden tail spark while ascending
        if (Math.random() > 0.45 && glitters.length < maxGlitters()) {
          glitters.push({
            x: r.x + (Math.random() - 0.5) * 3,
            y: r.y + 4,
            vx: (Math.random() - 0.5) * 0.5,
            vy: 0.4 + Math.random() * 0.6,
            alpha: 0.75,
            decay: 0.028,
            size: 1.2 + Math.random() * 0.9,
            phase: Math.random() * Math.PI * 2,
            swaySpeed: 0.08,
            color: GOLD_GLITTER_COLORS[0],
          });
        }

        // Rocket comet trail
        if (r.trail.length > 1) {
          for (let t = 1; t < r.trail.length; t++) {
            const p0 = r.trail[t - 1];
            const p1 = r.trail[t];
            const ratio = t / r.trail.length;
            ctx.strokeStyle = `rgba(${r.color}, ${ratio * 0.75})`;
            ctx.lineWidth = ratio * 3.0 + 0.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        // Bright rocket tip glow
        const tipGlow = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 10);
        tipGlow.addColorStop(0, `rgba(${r.color}, 1)`);
        tipGlow.addColorStop(0.35, `rgba(251, 191, 36, 0.8)`);
        tipGlow.addColorStop(1, `rgba(${r.color}, 0)`);
        ctx.fillStyle = tipGlow;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 10, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.1) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      // 3. Explosion burst sparks with glowing trails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > s.maxTrail) s.trail.shift();

        const dragFactor = Math.pow(s.drag, dt);
        s.vx *= dragFactor;
        s.vy *= dragFactor;
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= s.decay * dt;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && Math.random() > 0.72 ? 0.52 : 1;
        const effectiveAlpha = Math.max(0, s.alpha * flicker);

        // Sparkling trail stroke
        if (s.trail.length > 1) {
          for (let t = 1; t < s.trail.length; t++) {
            const p0 = s.trail[t - 1];
            const p1 = s.trail[t];
            const ratio = t / s.trail.length;
            ctx.strokeStyle = `rgba(${s.color}, ${effectiveAlpha * ratio * 0.55})`;
            ctx.lineWidth = Math.max(0.7, s.size * ratio * 0.9);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        // Outer soft glow halo
        const glowRadius = s.size * 3.0;
        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowRadius);
        glow.addColorStop(0, `rgba(${s.color}, ${effectiveAlpha * 0.95})`);
        glow.addColorStop(0.5, `rgba(${s.color}, ${effectiveAlpha * 0.4})`);
        glow.addColorStop(1, `rgba(${s.color}, 0)`);

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp vivid core visible on both light & dark backgrounds
        ctx.fillStyle = `rgba(${s.color}, ${effectiveAlpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.78, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Slow-fading golden glitter particles
      for (let i = glitters.length - 1; i >= 0; i--) {
        const g = glitters[i];
        g.phase += g.swaySpeed * dt;
        g.vx *= Math.pow(0.97, dt);
        g.vy = g.vy * Math.pow(0.985, dt) + 0.018 * dt;
        g.x += (g.vx + Math.sin(g.phase) * 0.25) * dt;
        g.y += g.vy * dt;
        g.alpha -= g.decay * dt;

        if (g.alpha <= 0.02) {
          glitters.splice(i, 1);
          continue;
        }

        const shimmer = 0.55 + 0.45 * Math.sin(g.phase * 2.2);
        const alpha = Math.max(0, g.alpha * shimmer);

        const glitterGlow = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.size * 2.5);
        glitterGlow.addColorStop(0, `rgba(255, 223, 89, ${alpha})`);
        glitterGlow.addColorStop(0.45, `rgba(${g.color}, ${alpha * 0.65})`);
        glitterGlow.addColorStop(1, `rgba(${g.color}, 0)`);

        ctx.fillStyle = glitterGlow;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.size * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.clearTimeout(introTimer1);
      if (introTimer2) window.clearTimeout(introTimer2);
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", syncCanvasSize);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery?.removeEventListener?.("change", handleMotionChange);
    };
  }, [isAdminRoute]);

  if (isAdminRoute) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none select-none z-[40] animate-fireworks-layer"
    />
  );
};

export default FestiveParticles;
