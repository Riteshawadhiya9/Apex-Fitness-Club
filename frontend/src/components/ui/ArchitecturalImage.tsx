"use client";

import { useState } from "react";

interface ArchitecturalImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  overlayClassName?: string;
}

export function ArchitecturalImage({
  src,
  fallbackSrc,
  alt,
  className = "",
  overlayClassName = "bg-gradient-to-t from-obsidian-black/70 via-obsidian-black/20 to-obsidian-black/10",
}: ArchitecturalImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    setFailed(true);
  };

  return (
    <div className="relative h-full w-full bg-obsidian-black overflow-hidden">
      {/* Obsidian-to-Gold Architectural Placeholder */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-obsidian-black via-matte-charcoal to-gold-tint flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(197,160,89,0.18),transparent_65%)]" />
        <div className="relative w-12 h-12 rounded-sm border border-champagne-gold/30 flex items-center justify-center">
          <span className="font-headline text-label-sm text-champagne-gold/50 tracking-widest">
            AF
          </span>
        </div>
      </div>

      {!failed && (
        <img
          src={currentSrc}
          alt={alt}
          onError={handleError}
          className={`relative z-10 h-full w-full object-cover ${className}`}
        />
      )}

      {/* Dark Obsidian Atmospheric Overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-20 ${overlayClassName}`}
      />
    </div>
  );
}
