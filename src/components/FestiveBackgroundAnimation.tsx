import React, { useEffect, useRef } from "react";

interface FestiveBackgroundAnimationProps {
  isMobile?: boolean;
}

interface SkyLantern {
  x: number;
  y: number;
  scale: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  swayPhase: number;
  flickerPhase: number;
  flickerSpeed: number;
  alpha: number;
  hueVariant: "gold" | "amber" | "coral";
}

interface LightWisp {
  corner: "left" | "right";
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  swayPhase: number;
  color: string;
}

/**
 * Combined Festive Animation:
 * 1. Glowing Sky Lanterns (Akash Kandil) drifting gently upward along the edges.
 * 2. Bottom-corner Diya glow auras with rising shimmering light wisps.
 */
const FestiveBackgroundAnimation: React.FC<FestiveBackgroundAnimationProps> = ({
  isMobile = false,
}) => {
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

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // --- 1. Sky Lanterns Setup ---
    const lanternCount = isMobile ? 5 : 9;
    const pickEdgeX = () => {
      // Keep most lanterns near left/right margins so center products remain crisp
      if (isMobile) {
        return Math.random() > 0.5
          ? width * (0.04 + Math.random() * 0.22)
          : width * (0.74 + Math.random() * 0.22);
      }
      const lane = Math.random();
      if (lane < 0.45) return width * (0.03 + Math.random() * 0.18);
      if (lane < 0.9) return width * (0.79 + Math.random() * 0.18);
      return width * (0.25 + Math.random() * 0.5);
    };

    const createLantern = (randomY = false): SkyLantern => {
      const variants: SkyLantern["hueVariant"][] = ["gold", "amber", "coral"];
      return {
        x: pickEdgeX(),
        y: randomY ? Math.random() * height : height + 50 + Math.random() * 90,
        scale: (isMobile ? 0.55 : 0.65) + Math.random() * 0.5,
        speedY: 0.35 + Math.random() * 0.35,
        swayAmp: 0.25 + Math.random() * 0.35,
        swaySpeed: 0.012 + Math.random() * 0.012,
        swayPhase: Math.random() * Math.PI * 2,
        flickerPhase: Math.random() * Math.PI * 2,
        flickerSpeed: 0.08 + Math.random() * 0.06,
        alpha: 0.45 + Math.random() * 0.3,
        hueVariant: variants[Math.floor(Math.random() * variants.length)],
      };
    };

    const lanterns: SkyLantern[] = Array.from({ length: lanternCount }, () =>
      createLantern(true)
    );

    // --- 2. Corner Diya Wisps Setup ---
    const wispCount = isMobile ? 12 : 22;
    const wispColors = [
      "244, 197, 66", // Gold
      "251, 146, 60", // Warm diya orange
      "253, 224, 71", // Bright candle yellow
      "56, 189, 248", // Accent sky-blue shimmer
    ];

    const createWisp = (corner: "left" | "right", randomProgress = false): LightWisp => {
      const baseX = corner === "left" ? 28 + Math.random() * 44 : width - (28 + Math.random() * 44);
      const maxLife = 110 + Math.floor(Math.random() * 70);
      const life = randomProgress ? Math.floor(Math.random() * maxLife) : 0;
      const vy = -(0.7 + Math.random() * 0.75);
      const vx = corner === "left" ? 0.1 + Math.random() * 0.25 : -(0.1 + Math.random() * 0.25);
      return {
        corner,
        x: baseX + vx * life,
        y: height - 18 + vy * life,
        vx,
        vy,
        life,
        maxLife,
        size: 1.8 + Math.random() * 2.6,
        swayPhase: Math.random() * Math.PI * 2,
        color: wispColors[Math.floor(Math.random() * wispColors.length)],
      };
    };

    const wisps: LightWisp[] = Array.from({ length: wispCount }, (_, i) =>
      createWisp(i % 2 === 0 ? "left" : "right", true)
    );

    const drawLantern = (l: SkyLantern) => {
      const w = 28 * l.scale;
      const h = 38 * l.scale;
      const flicker = 0.85 + 0.15 * Math.sin(l.flickerPhase);
      const tilt = Math.sin(l.swayPhase) * 0.07;

      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(tilt);
      ctx.globalAlpha = l.alpha * flicker;

      // Outer warm halo
      const halo = ctx.createRadialGradient(0, 0, w * 0.1, 0, 0, h * 1.45);
      halo.addColorStop(0, "rgba(253, 224, 71, 0.32)");
      halo.addColorStop(0.5, "rgba(245, 158, 11, 0.12)");
      halo.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, h * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Lantern paper body path (tapered rounded Akash Kandil shape)
      const topHalfW = w * 0.55;
      const midHalfW = w * 0.62;
      const botHalfW = w * 0.34;
      const topY = -h * 0.55;
      const botY = h * 0.45;

      const bodyGrad = ctx.createLinearGradient(0, topY, 0, botY);
      if (l.hueVariant === "gold") {
        bodyGrad.addColorStop(0, "rgba(217, 119, 6, 0.85)");
        bodyGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.92)");
        bodyGrad.addColorStop(1, "rgba(254, 240, 138, 0.98)");
      } else if (l.hueVariant === "amber") {
        bodyGrad.addColorStop(0, "rgba(194, 65, 12, 0.82)");
        bodyGrad.addColorStop(0.55, "rgba(249, 115, 22, 0.9)");
        bodyGrad.addColorStop(1, "rgba(253, 224, 71, 0.96)");
      } else {
        bodyGrad.addColorStop(0, "rgba(190, 24, 93, 0.72)");
        bodyGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.88)");
        bodyGrad.addColorStop(1, "rgba(254, 243, 199, 0.98)");
      }

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-topHalfW * 0.7, topY);
      ctx.quadraticCurveTo(0, topY - h * 0.14, topHalfW * 0.7, topY);
      ctx.bezierCurveTo(
        midHalfW,
        topY + h * 0.25,
        midHalfW * 0.9,
        botY - h * 0.2,
        botHalfW,
        botY
      );
      ctx.lineTo(-botHalfW, botY);
      ctx.bezierCurveTo(
        -midHalfW * 0.9,
        botY - h * 0.2,
        -midHalfW,
        topY + h * 0.25,
        -topHalfW * 0.7,
        topY
      );
      ctx.closePath();
      ctx.fill();

      // Subtle lantern paper ribs
      ctx.strokeStyle = "rgba(120, 53, 15, 0.28)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, topY - h * 0.06);
      ctx.lineTo(0, botY);
      ctx.stroke();

      // Bottom wire rim
      ctx.strokeStyle = "rgba(146, 64, 14, 0.65)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, botY, botHalfW, h * 0.045, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner bright flame core
      const flameGrad = ctx.createRadialGradient(0, botY - h * 0.06, 0, 0, botY - h * 0.06, w * 0.35);
      flameGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      flameGrad.addColorStop(0.45, "rgba(253, 224, 71, 0.9)");
      flameGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.arc(0, botY - h * 0.06, w * 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawCornerDiyaGlow = (time: number) => {
      const flicker = 0.88 + 0.12 * Math.sin(time * 0.005);
      const radius = isMobile ? 120 : 190;
      const corners = [
        { x: 36, y: height - 10 },
        { x: width - 36, y: height - 10 },
      ];

      for (const c of corners) {
        // Warm golden diya light beam rising gently from corner
        const beamGrad = ctx.createRadialGradient(
          c.x,
          c.y,
          4,
          c.x,
          c.y,
          radius
        );
        beamGrad.addColorStop(0, `rgba(253, 224, 71, ${0.28 * flicker})`);
        beamGrad.addColorStop(0.35, `rgba(245, 158, 11, ${0.14 * flicker})`);
        beamGrad.addColorStop(0.7, `rgba(56, 189, 248, ${0.06 * flicker})`);
        beamGrad.addColorStop(1, "rgba(245, 158, 11, 0)");

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Tiny glowing diya flame silhouette at the bottom corner
        ctx.save();
        ctx.translate(c.x, c.y - 6);
        const flameH = 12 * flicker;
        const flameGrad = ctx.createRadialGradient(0, -flameH * 0.4, 1, 0, -flameH * 0.4, flameH);
        flameGrad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
        flameGrad.addColorStop(0.45, "rgba(251, 191, 36, 0.78)");
        flameGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.ellipse(0, -flameH * 0.4, 5, flameH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Bottom Corner Diya Glow Auras
      drawCornerDiyaGlow(time);

      // 2. Shimmering Diya Wisps rising from bottom corners
      for (let i = 0; i < wisps.length; i++) {
        const wisp = wisps[i];
        wisp.life += 1;
        wisp.swayPhase += 0.04;
        wisp.x += wisp.vx + Math.sin(wisp.swayPhase) * 0.35;
        wisp.y += wisp.vy;

        if (wisp.life >= wisp.maxLife) {
          wisps[i] = createWisp(wisp.corner, false);
          continue;
        }

        const p = wisp.life / wisp.maxLife;
        const fade = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
        const alpha = Math.max(0, 0.55 * fade);

        const g = ctx.createRadialGradient(
          wisp.x,
          wisp.y,
          0,
          wisp.x,
          wisp.y,
          wisp.size * 3.5
        );
        g.addColorStop(0, `rgba(${wisp.color}, ${alpha})`);
        g.addColorStop(1, `rgba(${wisp.color}, 0)`);

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(wisp.x, wisp.y, wisp.size * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Floating Glowing Sky Lanterns
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        l.swayPhase += l.swaySpeed;
        l.flickerPhase += l.flickerSpeed;
        l.y -= l.speedY;
        l.x += Math.sin(l.swayPhase) * l.swayAmp;

        if (l.y < -80) {
          lanterns[i] = createLantern(false);
          continue;
        }

        drawLantern(l);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobile]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-40"
    />
  );
};

export default FestiveBackgroundAnimation;
