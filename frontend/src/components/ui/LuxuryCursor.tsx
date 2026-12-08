"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

type CursorVariant = "default" | "magnetic" | "inspect";

const SPRING_CONFIG = {
  stiffness: 180,
  damping: 24,
  mass: 0.5,
};

export function LuxuryCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [inspectLabel, setInspectLabel] = useState("VIEW");

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, SPRING_CONFIG);
  const ringY = useSpring(mouseY, SPRING_CONFIG);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || prefersReducedMotion) {
      return;
    }

    setEnabled(true);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible((prev) => (prev ? prev : true));

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>("[data-cursor]");

      if (!cursorEl) {
        setVariant("default");
        return;
      }

      const mode = cursorEl.dataset.cursor;
      if (mode === "inspect") {
        setVariant("inspect");
        setInspectLabel(
          (cursorEl.dataset.cursorLabel || "VIEW").toUpperCase()
        );
      } else if (mode === "magnetic") {
        setVariant("magnetic");
      } else {
        setVariant("default");
      }
    };

    const handleMouseLeave = () => {
      setVisible(false);
      setVariant("default");
    };

    const handleMouseEnter = () => {
      setVisible(true);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const ringSize =
    variant === "inspect" ? 68 : variant === "magnetic" ? 54 : 34;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Outer Weighted Reticle Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: visible ? 1 : 0,
          backgroundColor:
            variant === "inspect"
              ? "rgba(10, 10, 10, 0.72)"
              : variant === "magnetic"
              ? "rgba(197, 160, 89, 0.08)"
              : "rgba(197, 160, 89, 0)",
          borderColor:
            variant === "default"
              ? "rgba(197, 160, 89, 0.6)"
              : "rgba(229, 193, 123, 0.85)",
        }}
        transition={{
          duration: 0.18,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="fixed top-0 left-0 flex items-center justify-center rounded-full border"
      >
        {variant === "inspect" && (
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15 }}
            className="font-body text-[9px] font-semibold tracking-[0.22em] text-champagne-gold uppercase select-none"
          >
            {inspectLabel}
          </motion.span>
        )}
      </motion.div>

      {/* Precision Center Dot (6px solid #C5A059) */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: visible && variant !== "inspect" ? 1 : 0,
          scale: variant === "magnetic" ? 0.75 : 1,
        }}
        transition={{ duration: 0.12 }}
        className="fixed top-0 left-0 h-[6px] w-[6px] rounded-full bg-champagne-gold"
      />
    </div>
  );
}
