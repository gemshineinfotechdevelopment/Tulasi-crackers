import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./MotionPrimitives";

interface Rocket {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  targetY: number;
  palette: string[];
  isGrandGold: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  color: string;
  glitter: boolean;
  twinklePhase: number;
}

// High-contrast festive palettes visible over both warm cream and dark burgundy
const PALETTES: string[][] = [
  ["#D97706", "#EF9A28", "#FAD065"], // Rich Gold & Amber
  ["#B91C1C", "#EF4444", "#F59E0B"], // Deep Crimson & Gold
  ["#1D4ED8", "#0284C7", "#60A5FA"], // Royal Blue & Sky
  ["#047857", "#10B981", "#FBBF24"], // Emerald & Gold
  ["#7E22CE", "#A855F7", "#F472B6"], // Royal Purple & Magenta
];

/**
 * Full-viewport 3D-perspective Diwali fireworks overlay.
 * Rockets launch bottom-to-top and burst into multi-layered colorful explosions
 * visible over both cream and burgundy sections without blocking interaction.
 */
export const SparklerAmbientBg = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastLaunchAt = 0;
    const isMobile = window.innerWidth < 768;
    const maxParticles = isMobile ? 160 : 300;

    const rockets: Rocket[] = [];
    const particles: BurstParticle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launchRocket = () => {
      const w = width || window.innerWidth;
      const h = height || window.innerHeight;
      const startX = (0.1 + Math.random() * 0.8) * w;
      const targetY = (0.12 + Math.random() * 0.45) * h;
      const isGrandGold = Math.random() < 0.28;
      const palette = isGrandGold
        ? ["#B45309", "#D97706", "#EF9A28", "#FAD065"]
        : PALETTES[Math.floor(Math.random() * PALETTES.length)];

      rockets.push({
        x: startX,
        y: h + 8,
        z: (Math.random() - 0.5) * 160,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.5 + Math.random() * 3.5),
        targetY,
        palette,
        isGrandGold,
        trail: [],
      });
    };

    const detonate = (r: Rocket) => {
      const layers = 2;
      const baseCount = isMobile ? (r.isGrandGold ? 44 : 32) : (r.isGrandGold ? 72 : 50);

      for (let layer = 0; layer < layers; layer++) {
        const count = layer === 0 ? baseCount : Math.floor(baseCount * 0.5);
        const layerSpeed = layer === 0 ? (r.isGrandGold ? 5.2 : 4.1) : 2.2;

        for (let i = 0; i < count; i++) {
          if (particles.length >= maxParticles) particles.shift();

          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = layerSpeed * (0.65 + Math.random() * 0.55);

          particles.push({
            x: r.x,
            y: r.y,
            z: r.z,
            px: r.x,
            py: r.y,
            vx: Math.sin(phi) * Math.cos(theta) * speed,
            vy: Math.sin(phi) * Math.sin(theta) * speed,
            vz: Math.cos(phi) * speed,
            size: (r.isGrandGold ? 2.2 : 1.8) + Math.random() * 1.4,
            alpha: 0.95,
            decay: r.isGrandGold ? 0.0085 + Math.random() * 0.005 : 0.012 + Math.random() * 0.007,
            gravity: r.isGrandGold ? 0.045 : 0.038,
            drag: 0.968,
            color: r.palette[Math.floor(Math.random() * r.palette.length)],
            glitter: r.isGrandGold || Math.random() < 0.45,
            twinklePhase: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    resize();
    launchRocket();
    setTimeout(launchRocket, 450);

    const fov = 420;

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (now - lastLaunchAt > (isMobile ? 1200 : 1100)) {
        launchRocket();
        lastLaunchAt = now;
      }

      ctx.clearRect(0, 0, width, height);

      // Ascending bottom-to-top rockets with glowing golden trails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 12) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.globalAlpha = ratio * 0.85;
          ctx.fillStyle = "#D97706";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.0 * ratio, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = "#EF9A28";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.4) {
          detonate(r);
          rockets.splice(i, 1);
        }
      }

      // 3D-projected fireworks burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const prevScale = fov / Math.max(80, fov + p.z);
        p.px = p.x;
        p.py = p.y;

        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vz *= p.drag;
        p.vy += p.gravity;

        p.x += p.vx * prevScale;
        p.y += p.vy * prevScale;
        p.z += p.vz;

        p.alpha -= p.decay;
        p.twinklePhase += 0.25;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        const scale = fov / Math.max(80, fov + p.z);
        const shimmer = p.glitter ? 0.6 + 0.4 * Math.sin(p.twinklePhase) : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * shimmer);

        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.0, p.size * scale * 0.95);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.0, p.size * scale * 0.65), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 w-full h-full z-30 opacity-90"
    />
  );
};
