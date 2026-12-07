"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  staggerSelector?: string;
  y?: number;
  duration?: number;
  stagger?: number;
  delay?: number;
}

/**
 * Subtle once-only scroll-triggered reveal using GSAP ScrollTrigger.
 * Never permanently hides financial content and automatically disables under reduced-motion.
 */
export function ScrollReveal({
  children,
  className,
  staggerSelector,
  y = 14,
  duration = 0.45,
  stagger = 0.045,
  delay = 0,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          mobile: "(max-width: 767px)",
          desktop: "(min-width: 768px)",
        },
        (context) => {
          const { reduceMotion, mobile } = context.conditions || {};
          if (reduceMotion) return;

          const targets = staggerSelector
            ? Array.from(container.querySelectorAll(staggerSelector))
            : [container];

          if (targets.length === 0) return;

          // Keep animations lighter on mobile devices
          const resolvedY = mobile ? Math.min(8, y) : y;
          const resolvedDuration = mobile ? Math.min(0.28, duration) : duration;
          const resolvedStagger = mobile ? Math.min(0.03, stagger) : stagger;

          gsap.fromTo(
            targets,
            { opacity: 0, y: resolvedY },
            {
              opacity: 1,
              y: 0,
              duration: resolvedDuration,
              delay,
              stagger: targets.length > 1 ? resolvedStagger : 0,
              ease: "power3.out",
              clearProps: "transform,opacity,willChange",
              scrollTrigger: {
                trigger: container,
                start: "top 92%",
                once: true,
              },
            }
          );
        }
      );

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}
