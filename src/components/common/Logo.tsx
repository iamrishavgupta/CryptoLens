import React, { useId } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface CryptoLensMarkProps {
  className?: string;
}

export function CryptoLensMark({ className }: CryptoLensMarkProps) {
  const uid = useId().replace(/:/g, "");
  const ringGradId = `${uid}-ring`;
  const foldGradId = `${uid}-fold`;
  const handleGradId = `${uid}-handle`;
  const candleGradId = `${uid}-candle`;
  const cClipId = `${uid}-c-clip`;

  const cRingPath =
    "M 75.2 27.0 A 34 34 0 1 0 71.4 69.6 L 61.0 59.6 A 19.5 19.5 0 1 1 61.0 32.4 Z";

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-8 w-8 flex-shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={ringGradId}
          x1="18"
          y1="14"
          x2="76"
          y2="82"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6BFF8B" />
          <stop offset="48%" stopColor="#28D964" />
          <stop offset="100%" stopColor="#149A48" />
        </linearGradient>

        <linearGradient
          id={foldGradId}
          x1="18"
          y1="48"
          x2="70"
          y2="78"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#096B3A" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#054C2A" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#128A43" stopOpacity="0.85" />
        </linearGradient>

        <linearGradient
          id={handleGradId}
          x1="61"
          y1="60"
          x2="86"
          y2="85"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#199F4B" />
          <stop offset="55%" stopColor="#2CE06B" />
          <stop offset="100%" stopColor="#6BFF8B" />
        </linearGradient>

        <linearGradient
          id={candleGradId}
          x1="47"
          y1="32"
          x2="47"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6BFF8B" />
          <stop offset="100%" stopColor="#20CE5E" />
        </linearGradient>

        <clipPath id={cClipId}>
          <path d={cRingPath} />
        </clipPath>
      </defs>

      {/* Main stylized C-lens ribbon */}
      <path d={cRingPath} fill={`url(#${ringGradId})`} />

      {/* 3D ribbon fold shadow along the lower-left and bottom curve */}
      <g clipPath={`url(#${cClipId})`}>
        <path
          d="M 10 46 Q 28 73 74 71 L 68 85 L 10 82 Z"
          fill={`url(#${foldGradId})`}
        />
      </g>

      {/* Magnifying lens handle */}
      <line
        x1="64"
        y1="63"
        x2="85"
        y2="84"
        stroke={`url(#${handleGradId})`}
        strokeWidth="12.5"
        strokeLinecap="round"
      />

      {/* Three trading candlesticks inside the lens */}
      <g stroke={`url(#${candleGradId})`} fill={`url(#${candleGradId})`}>
        <line x1="36" y1="43" x2="36" y2="60" strokeWidth="2" strokeLinecap="round" />
        <rect x="33.5" y="47" width="5" height="9" rx="0.8" stroke="none" />

        <line x1="47" y1="32" x2="47" y2="54" strokeWidth="2" strokeLinecap="round" />
        <rect x="44.5" y="36.5" width="5" height="13" rx="0.8" stroke="none" />

        <line x1="58" y1="36" x2="58" y2="57" strokeWidth="2" strokeLinecap="round" />
        <rect x="55.5" y="41" width="5" height="11" rx="0.8" stroke="none" />
      </g>
    </svg>
  );
}

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  asLink?: boolean;
  onClick?: () => void;
}

const SIZE_CLASSES = {
  sm: {
    mark: "h-7 w-7",
    text: "text-base sm:text-lg",
    gap: "gap-1.5",
  },
  md: {
    mark: "h-8 w-8",
    text: "text-lg sm:text-xl",
    gap: "gap-2",
  },
  lg: {
    mark: "h-10 w-10",
    text: "text-xl sm:text-2xl",
    gap: "gap-2.5",
  },
} as const;

export const Logo = ({
  className,
  size = "md",
  showText = true,
  asLink = true,
  onClick,
}: LogoProps) => {
  const scale = SIZE_CLASSES[size];

  const content = (
    <>
      <CryptoLensMark className={scale.mark} />
      {showText && (
        <span
          className={cn(
            "whitespace-nowrap font-bold tracking-tight",
            scale.text
          )}
        >
          <span className="text-foreground">Crypto</span>
          <span className="bg-gradient-to-r from-[#4ade80] to-[#22c55e] bg-clip-text text-transparent">
            Lens
          </span>
        </span>
      )}
    </>
  );

  const wrapperClass = cn(
    "flex flex-shrink-0 items-center transition-opacity duration-150 hover:opacity-90",
    scale.gap,
    className
  );

  if (!asLink) {
    return (
      <div className={wrapperClass} onClick={onClick}>
        {content}
      </div>
    );
  }

  return (
    <Link href="/" onClick={onClick} className={wrapperClass}>
      {content}
    </Link>
  );
};

export default Logo;
