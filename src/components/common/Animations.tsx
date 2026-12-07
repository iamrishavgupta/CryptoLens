import { motion } from "motion/react";
import { ReactNode } from "react";
import { MOTION_EASE, MOTION_DURATION } from "@/lib/motion-tokens";

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: "up" | "down" | "left" | "right";
  distance?: number;
  className?: string;
}

export const FadeIn = ({
  children,
  delay = 0,
  duration = MOTION_DURATION.card,
  direction = "up",
  distance = 10,
  className = "",
}: FadeInProps) => {
  const directions = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        ...directions[direction],
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      transition={{
        duration,
        delay,
        ease: MOTION_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SlideInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: "left" | "right" | "up" | "down";
  className?: string;
}

export const SlideIn = ({
  children,
  delay = 0,
  duration = MOTION_DURATION.card,
  direction = "left",
  className = "",
}: SlideInProps) => {
  const variants = {
    hidden: {
      opacity: 0,
      x: direction === "left" ? -16 : direction === "right" ? 16 : 0,
      y: direction === "up" ? -16 : direction === "down" ? 16 : 0,
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
    },
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={variants}
      transition={{
        duration,
        delay,
        ease: MOTION_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ScaleInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  scale?: number;
  className?: string;
}

export const ScaleIn = ({
  children,
  delay = 0,
  duration = MOTION_DURATION.modal,
  scale = 0.96,
  className = "",
}: ScaleInProps) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        scale,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      transition={{
        duration,
        delay,
        ease: MOTION_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerProps {
  children: ReactNode[];
  staggerDelay?: number;
  className?: string;
}

export const Stagger = ({
  children,
  staggerDelay = MOTION_DURATION.stagger,
  className = "",
}: StaggerProps) => {
  return (
    <div className={className}>
      {children.map((child, index) => (
        <FadeIn key={index} delay={index * staggerDelay}>
          {child}
        </FadeIn>
      ))}
    </div>
  );
};

export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: MOTION_DURATION.page, ease: MOTION_EASE },
};

export const cardHover = {
  hover: {
    y: -2,
    transition: { duration: MOTION_DURATION.hover, ease: MOTION_EASE },
  },
};

export const buttonHover = {
  hover: { scale: 1.015 },
  tap: { scale: 0.98 },
  transition: { duration: MOTION_DURATION.press, ease: MOTION_EASE },
};
