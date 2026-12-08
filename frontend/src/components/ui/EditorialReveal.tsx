"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface EditorialRevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  immediate?: boolean;
  className?: string;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function EditorialReveal({
  children,
  delay = 0,
  duration = 0.65,
  yOffset = 28,
  immediate = false,
  className = "",
}: EditorialRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        className="h-full"
        initial={{ y: yOffset, opacity: 0 }}
        animate={immediate ? { y: 0, opacity: 1 } : undefined}
        whileInView={immediate ? undefined : { y: 0, opacity: 1 }}
        viewport={immediate ? undefined : { once: true, amount: 0.15 }}
        transition={{
          duration,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
