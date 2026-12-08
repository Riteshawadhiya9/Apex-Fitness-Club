"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  featured?: boolean;
  cursorMode?: "inspect" | "magnetic";
  cursorLabel?: string;
}

export function SpotlightCard({
  children,
  className = "",
  featured = false,
  cursorMode,
  cursorLabel,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseEnter = () => setOpacity(1);
  const handleMouseLeave = () => setOpacity(0);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-cursor={cursorMode}
      data-cursor-label={cursorLabel}
      className={`relative overflow-hidden rounded transition-colors duration-state-change ease-state-change ${
        featured
          ? "bg-elevated-charcoal border border-champagne-gold ring-1 ring-champagne-gold/30"
          : "bg-matte-charcoal border border-champagne-gold/25 hover:border-champagne-gold/50"
      } ${className}`}
    >
      {/* Radial Champagne Gold Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(520px circle at ${position.x}px ${position.y}px, rgba(197, 160, 89, 0.12), transparent 45%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
