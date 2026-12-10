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

const PALETTES = [
  ["244, 197, 66", "253, 224, 71", "255, 255, 255"], // Festive Gold & White
  ["56, 189, 248", "125, 211, 252", "244, 197, 66"], // Sky Blue & Gold
  ["251, 146, 60", "244, 197, 66", "254, 240, 138"], // Warm Amber / Diya Orange
  ["52, 211, 153", "167, 243, 208", "244, 197, 66"], // Emerald & Gold
  ["192, 132, 252", "244, 197, 66", "255, 255, 255"], // Royal Violet & Gold
];

/**
 * Sky-shot cracker canvas animation:
 * Rockets launch from the bottom with glowing trails and burst at high
 * altitude into softly glowing, shimmering star showers.
 */
const FestiveParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const spawnRocket = () => {
      const startX = width * (0.1 + Math.random() * 0.8);
      const targetY = height * (0.14 + Math.random() * 0.36);
      const speedY = -(6.5 + Math.random() * 3.2);
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];

      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: speedY,
        targetY,
        color: palette[0],
        trail: [],
      });
    };

    const explode = (x: number, y: number) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const sparkCount = isMobile ? 34 : 56;
      const baseSpeed = isMobile ? 2.6 : 3.6;

      // Secondary inner ring + outer burst for realistic cracker bloom
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.15;
        const speed = (0.45 + Math.random() * 0.75) * baseSpeed;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.012 + Math.random() * 0.012,
          size: 1.8 + Math.random() * 2.2,
          color: palette[Math.floor(Math.random() * palette.length)],
          twinkle: Math.random() > 0.35,
        });
      }
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Launch initial pair right away
    spawnRocket();
    let initialTimer: number | undefined;
    if (!isMobile) {
      initialTimer = window.setTimeout(spawnRocket, 450);
    }

    let lastSpawn = performance.now();
    const spawnInterval = isMobile ? 1600 : 1050;

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (now - lastSpawn >= spawnInterval) {
        spawnRocket();
        if (!isMobile && Math.random() > 0.55) {
          spawnRocket();
        }
        lastSpawn = now;
      }

      // Update & draw ascending rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985; // Slight upward deceleration as it climbs

        // Draw glowing rocket tail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.fillStyle = `rgba(${r.color}, ${ratio * 0.65})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5 * ratio + 0.6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright rocket tip
        const tipGlow = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 8);
        tipGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        tipGlow.addColorStop(0.4, `rgba(${r.color}, 0.75)`);
        tipGlow.addColorStop(1, `rgba(${r.color}, 0)`);
        ctx.fillStyle = tipGlow;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      // Update & draw burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.965;
        s.vy *= 0.965;
        s.vy += 0.045; // Gentle gravity arc
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && Math.random() > 0.7 ? 0.55 : 1;
        const effectiveAlpha = Math.max(0, s.alpha * flicker);

        const glow = ctx.createRadialGradient(
          s.x,
          s.y,
          0,
          s.x,
          s.y,
          s.size * 2.8
        );
        glow.addColorStop(0, `rgba(${s.color}, ${effectiveAlpha})`);
        glow.addColorStop(0.5, `rgba(${s.color}, ${effectiveAlpha * 0.35})`);
        glow.addColorStop(1, `rgba(${s.color}, 0)`);

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${effectiveAlpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      if (initialTimer !== undefined) {
        window.clearTimeout(initialTimer);
      }
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-40 opacity-75"
    />
  );
};

export default FestiveParticles;
