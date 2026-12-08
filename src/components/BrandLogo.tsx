import { useMemo } from "react";
import emblemData from "./emblem-data.json";

interface BrandLogoProps {
  onClick?: () => void;
}

function pointsToSvgPath(points: number[][]): string {
  return (
    points
      .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${(-y).toFixed(2)}`)
      .join("") + "Z"
  );
}

export default function BrandLogo({ onClick }: BrandLogoProps) {
  const emblemPath = useMemo(
    () =>
      emblemData
        .map((shape) => [pointsToSvgPath(shape.o), ...shape.h.map(pointsToSvgPath)].join(" "))
        .join(" "),
    [],
  );

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Dibyajyoti Rabha — Scroll to top"
      className="group inline-flex h-[42px] cursor-pointer items-center gap-2.5 bg-transparent px-0 text-[#f1f3f6] transition-opacity duration-200 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1f3f6]"
    >
      <svg
        viewBox="-4.3 -2.8 8.6 5.6"
        className="h-[18px] w-[28px] shrink-0 transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="brand-chrome-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="42%" stopColor="#c8d1de" />
            <stop offset="72%" stopColor="#7a8596" />
            <stop offset="100%" stopColor="#f1f3f6" />
          </linearGradient>
        </defs>
        <path d={emblemPath} fill="url(#brand-chrome-grad)" fillRule="evenodd" />
      </svg>
      <span className="text-[11px] font-extrabold tracking-[0.12em] text-[#f1f3f6]">
        DIBRAB
      </span>
    </button>
  );
}
