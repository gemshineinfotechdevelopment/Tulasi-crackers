import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUp } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Reusable GSAP hero timeline choreography for inner brand/info pages.
 */
export function animatePageHero(root: HTMLElement): gsap.core.Timeline | null {
  if (prefersReducedMotion()) return null;
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  const eyebrow = root.querySelectorAll("[data-hero-eyebrow]");
  const title = root.querySelectorAll("[data-hero-title]");
  const desc = root.querySelectorAll("[data-hero-desc]");
  const actions = root.querySelectorAll("[data-hero-action]");

  if (eyebrow.length) tl.from(eyebrow, { opacity: 0, y: 10, duration: 0.3, clearProps: "transform,opacity" });
  if (title.length) tl.from(title, { opacity: 0, y: 14, duration: 0.38, clearProps: "transform,opacity" }, "-=0.2");
  if (desc.length) tl.from(desc, { opacity: 0, y: 12, duration: 0.35, clearProps: "transform,opacity" }, "-=0.22");
  if (actions.length) {
    tl.from(
      actions,
      { opacity: 0, y: 10, stagger: 0.05, duration: 0.32, clearProps: "transform,opacity" },
      "-=0.22"
    );
  }
  return tl;
}

/**
 * Reusable GSAP ScrollTrigger choreography for section headings, paragraphs, cards, icons, and panels.
 */
export function setupSectionScrollAnimations(root: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const isMobile = window.innerWidth < 768;

  // Section headings & supporting subtitles
  root.querySelectorAll<HTMLElement>("[data-anim-heading]").forEach((heading) => {
    gsap.from(heading, {
      opacity: 0,
      y: isMobile ? 10 : 14,
      duration: 0.38,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: heading,
        start: "top 95%",
        once: true,
      },
    });
  });

  // Information / channel cards batched cleanly per viewport row
  const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-anim-card]"));
  if (cards.length) {
    gsap.set(cards, { opacity: 0, y: isMobile ? 10 : 14 });
    ScrollTrigger.batch(cards, {
      start: "top 95%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.36,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });

        const icons = batch
          .map((c) => c.querySelector<HTMLElement>("[data-anim-icon]"))
          .filter((el): el is HTMLElement => Boolean(el));
        if (icons.length) {
          gsap.fromTo(
            icons,
            { scale: 0.92, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.32,
              stagger: 0.03,
              ease: "power2.out",
              clearProps: "transform,opacity",
            }
          );
        }
      },
    });
  }

  // Sequential numbered instructions / process steps
  const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-anim-step]"));
  if (steps.length) {
    gsap.set(steps, { opacity: 0, y: isMobile ? 10 : 14 });
    ScrollTrigger.batch(steps, {
      start: "top 95%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      },
    });
  }

  // Panels, map blocks, notices, and closing CTAs
  root.querySelectorAll<HTMLElement>("[data-anim-panel]").forEach((panel) => {
    gsap.from(panel, {
      opacity: 0,
      y: isMobile ? 10 : 14,
      duration: 0.38,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: panel,
        start: "top 95%",
        once: true,
      },
    });
  });

  // Subtle fade-in for maps / images (no continuous animation)
  root.querySelectorAll<HTMLElement>("[data-anim-media]").forEach((media) => {
    gsap.from(media, {
      opacity: 0,
      scale: 0.99,
      duration: 0.38,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: media,
        start: "top 95%",
        once: true,
      },
    });
  });
}

/**
 * Top luxury scroll progress bar across the viewport.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[65] origin-left bg-gradient-to-r from-[#641626] via-[#D8BD91] to-[#450D19] pointer-events-none"
      style={{ scaleX }}
    />
  );
};

/**
 * Smooth Back-to-Top interaction button shown cleanly after hero scroll.
 */
export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible || (typeof window !== "undefined" && window.location.pathname.startsWith("/admin"))) {
    return null;
  }

  return (
    <motion.button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.25 }}
      aria-label="Scroll back to top"
      className="fixed bottom-24 right-4 sm:bottom-24 sm:right-6 z-40 w-10 h-10 rounded-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] border border-[#D8BD91]/50 shadow-lg backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
    >
      <ArrowUp className="w-4 h-4 text-[#D8BD91]" />
    </motion.button>
  );
};

interface GsapRevealProps {
  children: React.ReactNode;
  className?: string;
  variant?: "fade-up" | "clip-up" | "slide-left" | "slide-right" | "scale";
  delay?: number;
  duration?: number;
}

/**
 * Reusable GSAP ScrollTrigger reveal container with clean context cleanup.
 */
export const GsapReveal: React.FC<GsapRevealProps> = ({
  children,
  className = "",
  variant = "fade-up",
  delay = 0,
  duration = 0.38,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const fromVars: gsap.TweenVars = { opacity: 0, duration, delay, ease: "power2.out" };
      if (variant === "fade-up") fromVars.y = 14;
      if (variant === "slide-left") fromVars.x = -16;
      if (variant === "slide-right") fromVars.x = 16;
      if (variant === "scale") fromVars.scale = 0.97;
      if (variant === "clip-up") {
        fromVars.y = 12;
      }

      gsap.from(el, {
        ...fromVars,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 94%",
          once: true,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [variant, delay, duration]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

interface GsapStaggerGridProps {
  children: React.ReactNode;
  className?: string;
  itemSelector?: string;
  clipImageSelector?: string;
  iconScaleSelector?: string;
  stagger?: number;
}

/**
 * Staggered scroll entrance for product grids, category cards (with optional clip-path image reveal),
 * trust icons, and footer columns. Uses once: true for clean scroll stability.
 */
export const GsapStaggerGrid: React.FC<GsapStaggerGridProps> = ({
  children,
  className = "",
  itemSelector = "[data-stagger-item]",
  clipImageSelector,
  iconScaleSelector,
  stagger = 0.035,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const items = el.querySelectorAll(itemSelector);
      if (items.length) {
        gsap.from(items, {
          opacity: 0,
          y: 12,
          duration: 0.36,
          stagger,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 94%",
            once: true,
          },
        });
      }

      if (clipImageSelector) {
        const imgs = el.querySelectorAll(clipImageSelector);
        if (imgs.length) {
          gsap.from(imgs, {
            scale: 1.03,
            duration: 0.4,
            stagger,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 94%",
              once: true,
            },
          });
        }
      }

      if (iconScaleSelector) {
        const icons = el.querySelectorAll(iconScaleSelector);
        if (icons.length) {
          gsap.from(icons, {
            scale: 0.9,
            opacity: 0,
            duration: 0.32,
            stagger,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 94%",
              once: true,
            },
          });
        }
      }
    }, containerRef);

    return () => ctx.revert();
  }, [itemSelector, clipImageSelector, iconScaleSelector, stagger]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
};

interface ParallaxMediaProps {
  children: React.ReactNode;
  className?: string;
  yPercent?: number;
}

/**
 * Subtle desktop-only scrubbed GSAP parallax container (auto-disabled on mobile & reduced motion).
 */
export const ParallaxMedia: React.FC<ParallaxMediaProps> = ({
  children,
  className = "",
  yPercent = 8,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const media = mediaRef.current;
    if (!wrap || !media || prefersReducedMotion() || window.innerWidth < 768) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        media,
        { yPercent: -yPercent },
        {
          yPercent,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, [yPercent]);

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`}>
      <div ref={mediaRef} className="w-full h-full will-change-transform">
        {children}
      </div>
    </div>
  );
};
