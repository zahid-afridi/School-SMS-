"use client";

import React from "react";

/**
 * Top waves for Template 1 (Ginyard International style).
 * Deep navy wave (#0e254d) with cyan wave (#1ba7dc) underneath.
 */
export function BlueWavesTopSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 500 90"
      preserveAspectRatio="none"
      className={className || "pointer-events-none absolute left-0 top-0 h-auto w-full"}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="blueWaveTopGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0c2247" />
          <stop offset="100%" stopColor="#122f5c" />
        </linearGradient>
      </defs>
      {/* Cyan sub-wave */}
      <path
        d="M 0 0 L 500 0 L 500 48 C 390 74 270 28 150 48 C 80 58 35 44 0 54 Z"
        fill="#1fa7dc"
      />
      {/* Primary deep navy wave */}
      <path
        d="M 0 0 L 500 0 L 500 38 C 385 64 260 22 145 40 C 75 50 30 36 0 44 Z"
        fill="url(#blueWaveTopGrad)"
      />
    </svg>
  );
}

/**
 * Bottom waves for Template 1 (Ginyard International style).
 * Cyan swoosh (#1ba7dc) with deep navy (#0e254d) bottom base.
 */
export function BlueWavesBottomSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 500 75"
      preserveAspectRatio="none"
      className={className || "pointer-events-none absolute bottom-0 left-0 h-auto w-full"}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="blueWaveBotGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0c2247" />
          <stop offset="100%" stopColor="#122f5c" />
        </linearGradient>
      </defs>
      {/* Cyan wave layer */}
      <path
        d="M 0 38 C 120 18 260 58 380 32 C 430 20 470 26 500 28 L 500 75 L 0 75 Z"
        fill="#1fa7dc"
      />
      {/* Primary deep navy wave base */}
      <path
        d="M 0 48 C 130 30 270 66 390 42 C 440 32 475 36 500 38 L 500 75 L 0 75 Z"
        fill="url(#blueWaveBotGrad)"
      />
    </svg>
  );
}

/**
 * Top angular banners for Template 2 (Highlands State style).
 * Dark navy (#121633) with gold/yellow (#e89f2a) and white diagonal slashes.
 */
export function GoldGeometricTopSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 500 65"
      preserveAspectRatio="none"
      className={className || "pointer-events-none absolute left-0 top-0 h-auto w-full"}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Navy base corner block */}
      <polygon points="0,0 260,0 230,55 0,55" fill="#121633" />
      {/* Gold angular banner */}
      <polygon points="0,0 250,0 220,55 0,55" fill="#e89f2a" />
      {/* Diagonal slash cuts */}
      <polygon points="252,28 260,28 245,55 237,55" fill="#121633" />
      <polygon points="266,28 274,28 259,55 251,55" fill="#121633" />

      {/* Right top navy header band */}
      <polygon points="280,0 500,0 500,55 450,55 435,0" fill="#121633" />
      {/* Gold accent on right */}
      <polygon points="450,0 500,0 500,45 470,45 440,0" fill="#e89f2a" />
    </svg>
  );
}

/**
 * Bottom angular banners for Template 2 (Highlands State style).
 * Dark navy base with gold banner and diagonal slashes.
 */
export function GoldGeometricBottomSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 500 60"
      preserveAspectRatio="none"
      className={className || "pointer-events-none absolute bottom-0 left-0 h-auto w-full"}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Navy bottom base */}
      <polygon points="0,15 280,15 260,60 0,60" fill="#121633" />
      {/* Gold banner */}
      <polygon points="0,22 270,22 250,60 0,60" fill="#e89f2a" />
      {/* Diagonal slash cuts */}
      <polygon points="230,30 240,30 225,58 215,58" fill="#ffffff" />
      <polygon points="246,30 256,30 241,58 231,58" fill="#ffffff" />

      {/* Right bottom accents */}
      <polygon points="380,60 500,20 500,60" fill="#121633" />
      <polygon points="410,60 500,30 500,60" fill="#e89f2a" />
    </svg>
  );
}

/**
 * Ginyard style logo: stylized wing crest with central figure / star.
 */
export function WingLogoSvg({ className = "h-8 w-8 text-[#0c2247]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 80" className={className} fill="currentColor">
      {/* Central figure / crest */}
      <circle cx="50" cy="18" r="7" />
      <path d="M 50 30 C 43 30 38 35 38 42 L 62 42 C 62 35 57 30 50 30 Z" />
      {/* Top curved wings */}
      <path d="M 50 36 C 36 22 18 20 4 28 C 16 38 32 44 50 48 C 68 44 84 38 96 28 C 82 20 64 22 50 36 Z" />
      {/* Middle chevron wings */}
      <path d="M 50 50 C 38 42 24 38 10 42 C 22 52 36 58 50 62 C 64 58 78 52 90 42 C 76 38 62 42 50 50 Z" />
      {/* Bottom chevron */}
      <path d="M 50 64 C 42 58 32 56 20 58 C 30 66 40 70 50 74 C 60 70 70 66 80 58 C 68 56 58 58 50 64 Z" />
    </svg>
  );
}

/**
 * Highlands style logo: Golden graduation mortarboard cap with open book.
 */
export function GraduationCapLogoSvg({ className = "h-8 w-8 text-[#e89f2a]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 80" className={className} fill="currentColor">
      {/* Cap top rhombus */}
      <polygon points="50,10 90,26 50,42 10,26" />
      {/* Cap base skullcap */}
      <path d="M 30 35 L 30 50 C 30 56 40 60 50 60 C 60 60 70 56 70 50 L 70 35 C 64 39 57 42 50 42 C 43 42 36 39 30 35 Z" />
      {/* Tassel */}
      <path d="M 82 29 L 85 46 C 85 49 87 50 89 50 C 91 50 93 49 93 46 L 86 28 Z" />
      {/* Open book underneath */}
      <path d="M 50 64 C 40 59 26 59 12 62 L 12 74 C 26 71 40 71 50 76 C 60 71 74 71 88 74 L 88 62 C 74 59 60 59 50 64 Z" />
    </svg>
  );
}

/**
 * Watermark school crest.
 */
export function WatermarkCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className || "pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 opacity-[0.06]"}
      fill="currentColor"
    >
      <path d="M 50 5 L 85 18 L 85 55 C 85 75 50 95 50 95 C 50 95 15 75 15 55 L 15 18 Z" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="50" cy="40" r="16" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <polygon points="50,30 54,38 62,38 56,43 58,51 50,46 42,51 44,43 38,38 46,38" />
      <path d="M 28 68 C 38 63 45 64 50 68 C 55 64 62 63 72 68" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/**
 * Barcode component rendering realistic crisp bars.
 */
export function BarcodeSvg({
  seed,
  className,
  color = "#0c2247",
}: {
  seed: string;
  className?: string;
  color?: string;
}) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const bars: { width: number; gap: number }[] = [];
  let n = hash || 12345;
  for (let i = 0; i < 38; i++) {
    n = (n * 1664525 + 1013904223) >>> 0;
    bars.push({
      width: (n % 3) + 1,
      gap: ((n >> 2) % 2) + 1,
    });
  }

  let totalWidth = 0;
  bars.forEach((b) => {
    totalWidth += b.width + b.gap;
  });

  let currentX = 0;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} 32`}
      className={className || "h-7 w-40"}
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {bars.map((bar, i) => {
        const x = currentX;
        currentX += bar.width + bar.gap;
        return (
          <rect
            key={i}
            x={x}
            y={0}
            width={bar.width}
            height={32}
            fill={color}
          />
        );
      })}
    </svg>
  );
}

/**
 * 100% Vector QR Code SVG generator.
 */
export function VectorQrCodeSvg({
  value,
  size = 56,
  color = "#0c2247",
}: {
  value: string;
  size?: number;
  color?: string;
}) {
  // Deterministic 21x21 QR-like matrix
  const matrixSize = 21;
  const matrix: boolean[][] = Array.from({ length: matrixSize }, () =>
    Array(matrixSize).fill(false)
  );

  // Position markers
  const drawMarker = (startX: number, startY: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          matrix[startY + r][startX + c] = true;
        }
      }
    }
  };

  drawMarker(0, 0);
  drawMarker(14, 0);
  drawMarker(0, 14);

  // Timing patterns
  for (let i = 7; i < 14; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Data filling based on hash of value
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h * 37 + value.charCodeAt(i)) >>> 0;
  }

  let seed = h || 987654;
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      // Don't overwrite corner markers
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= 13;
      const inBottomLeft = r >= 13 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      seed = (seed * 1103515245 + 12345) >>> 0;
      matrix[r][c] = (seed % 100) > 48;
    }
  }

  return (
    <svg
      viewBox={`0 0 ${matrixSize} ${matrixSize}`}
      width={size}
      height={size}
      className="shrink-0 rounded-sm bg-white p-0.5"
    >
      {matrix.map((row, r) =>
        row.map((active, c) =>
          active ? (
            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={color} />
          ) : null
        )
      )}
    </svg>
  );
}

/**
 * Realistic handwritten cursive signature SVG graphic.
 */
export function CursiveSignatureSvg({
  className = "h-8 w-24 text-slate-800",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 40" className={className} fill="none" stroke="currentColor">
      <path
        d="M 10 28 C 18 12 28 8 32 18 C 36 28 38 34 44 26 C 50 16 54 18 58 24 C 62 30 68 28 72 20 C 76 12 82 22 88 26 C 94 30 102 24 110 20"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 22 22 Q 40 32 60 26 Q 80 20 105 28"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Lanyard badge clip punch hole indicator (top edge or top corner).
 */
export function PunchHoleNotch({ position = "corner" }: { position?: "corner" | "center" }) {
  if (position === "center") {
    return (
      <div className="pointer-events-none absolute left-1/2 top-1.5 -translate-x-1/2">
        <div className="h-2 w-7 rounded-full border border-slate-400/40 bg-slate-900/15 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]" />
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute right-3.5 top-2">
      <div className="h-4 w-4 rounded-full border border-slate-400/40 bg-slate-900/20 shadow-[inset_0_1.5px_2px_rgba(0,0,0,0.5)]" />
    </div>
  );
}
