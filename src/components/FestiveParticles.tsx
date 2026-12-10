import React, { useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: TrailPoint[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  twinkle: boolean;
}

interface BurstFlash {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

const VIVID_COLORS = [
  "255, 71, 145",   // Vivid Magenta / Pink
  "244, 197, 66",   // Festive Gold
  "34, 211, 238",   // Electric Cyan
  "52, 211, 153",   // Emerald Green
  "251, 146, 60",   // Sunset Orange
  "192, 132, 252",  // Neon Violet
  "250, 204, 21",   // Bright Yellow
  "244, 63, 94",    // Rose Red
  "56, 189, 248",   // Sky Blue
];

/**
 * Colorful Sky-Shot Firework Animation:
 * Launches bright rockets upward from the bottom with glowing comet tails
 * that burst at high altitude into vivid multi-colored firework showers.
 */
const FestiveParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: BurstFlash[] = [];

    const spawnRocket = () => {
      const startX = width * (0.08 + Math.random() * 0.84);
      const targetY = height * (0.12 + Math.random() * 0.36);
      const speedY = -(7.2 + Math.random() * 3.4);
      const color = VIVID_COLORS[Math.floor(Math.random() * VIVID_COLORS.length)];

      rockets.push({
        x: startX,
        y: height + 12,
        vx: (Math.random() - 0.5) * 1.6,
        vy: speedY,
        targetY,
        color,
        trail: [],
      });
    };

    const explode = (x: number, y: number, primaryColor: string) => {
      const secondaryColor = VIVID_COLORS[Math.floor(Math.random() * VIVID_COLORS.length)];
      const accentColor = VIVID_COLORS[Math.floor(Math.random() * VIVID_COLORS.length)];
      const isRainbowBurst = Math.random() > 0.45;
      const sparkCount = isMobile ? 22 : 34;
      const baseSpeed = isMobile ? 2.5 : 3.4;

      flashes.push({
        x,
        y,
        radius: isMobile ? 28 : 42,
        alpha: 0.75,
        color: primaryColor,
      });

      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.18;
        const speed = (0.38 + Math.random() * 0.85) * baseSpeed;
        let sparkColor = primaryColor;
        if (isRainbowBurst) {
          sparkColor = VIVID_COLORS[Math.floor(Math.random() * VIVID_COLORS.length)];
        } else {
          const pick = i % 3;
          sparkColor = pick === 0 ? primaryColor : pick === 1 ? secondaryColor : accentColor;
        }

        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.013,
          size: 2.0 + Math.random() * 2.5,
          color: sparkColor,
          twinkle: Math.random() > 0.3,
        });
      }
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Launch a single initial rocket cleanly
    spawnRocket();

    let lastSpawn = performance.now();
    const spawnInterval = isMobile ? 2800 : 2100;

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (now - lastSpawn >= spawnInterval) {
        spawnRocket();
        lastSpawn = now;
      }

      // Draw brief burst flash halos
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.alpha -= 0.06;
        f.radius += 1.8;
        if (f.alpha <= 0.02) {
          flashes.splice(i, 1);
          continue;
        }
        const halo = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        halo.addColorStop(0, `rgba(255, 255, 255, ${f.alpha * 0.8})`);
        halo.addColorStop(0.45, `rgba(${f.color}, ${f.alpha * 0.55})`);
        halo.addColorStop(1, `rgba(${f.color}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw ascending colorful rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 12) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985;

        // Glowing rocket tail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.fillStyle = `rgba(${r.color}, ${ratio * 0.75})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.8 * ratio + 0.7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rocket head glow
        const tipGlow = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 10);
        tipGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
        tipGlow.addColorStop(0.4, `rgba(${r.color}, 0.85)`);
        tipGlow.addColorStop(1, `rgba(${r.color}, 0)`);
        ctx.fillStyle = tipGlow;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 10, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update & draw colorful burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.962;
        s.vy *= 0.962;
        s.vy += 0.048;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && Math.random() > 0.7 ? 0.5 : 1;
        const effectiveAlpha = Math.max(0, s.alpha * flicker);

        const glow = ctx.createRadialGradient(
          s.x,
          s.y,
          0,
          s.x,
          s.y,
          s.size * 3.1
        );
        glow.addColorStop(0, `rgba(${s.color}, ${effectiveAlpha})`);
        glow.addColorStop(0.5, `rgba(${s.color}, ${effectiveAlpha * 0.45})`);
        glow.addColorStop(1, `rgba(${s.color}, 0)`);

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 3.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${effectiveAlpha * 0.92})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-40 opacity-70"
    />
  );
};

export default FestiveParticles;
