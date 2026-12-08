import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./Folder.css";

export interface FolderItem {
  title?: string;
  description?: string;
  image?: string;
  alt?: string;
}

export interface FolderProps {
  items?: FolderItem[];
  label?: string;
  color?: string;
  paperColor?: string;
  tabPosition?: "left" | "center" | "right";
  size?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onItemClick?: (item: FolderItem, index: number) => void;
  closeOnOutsideClick?: boolean;
  theme?: "dark" | "light";
  className?: string;
  style?: React.CSSProperties;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [58, 67, 82];
}

function mixChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function mixRgb(rgb: [number, number, number], target: [number, number, number], t: number): string {
  return `rgb(${mixChannel(rgb[0], target[0], t)}, ${mixChannel(rgb[1], target[1], t)}, ${mixChannel(rgb[2], target[2], t)})`;
}

export default function Folder({
  items = [],
  label = "Projects",
  color = "#3a4352",
  paperColor = "#f1f3f6",
  tabPosition = "right",
  size = 1.2,
  open,
  defaultOpen = false,
  onOpenChange,
  onItemClick,
  closeOnOutsideClick = false,
  theme = "dark",
  className = "",
  style,
}: FolderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [hovered, setHovered] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isControlled = open !== undefined;
  const isOpen = isControlled ? Boolean(open) : internalOpen;
  const scale = Math.max(0.5, size);

  const visibleItems = useMemo(() => items.slice(0, 8), [items]);
  const count = visibleItems.length;

  const setOpenState = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    if (next !== isOpen) onOpenChange?.(next);
  };

  useEffect(() => {
    if (!closeOnOutsideClick || !isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenState(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenState(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  });

  const w = 224 * scale;
  const h = 176 * scale;
  const tabH = 22 * scale;
  const r = 12 * scale;
  const frontTop = tabH + h * 0.28;
  const frontH = tabH + h - frontTop;
  const docW = w * 0.52;
  const docH = docW * 1.22;

  const shoulder = tabH * 0.72;
  const tabW = Math.max(w * 0.36, Math.min(w * 0.64, (label.length * 8.8 + 34) * scale));
  const tabX =
    tabPosition === "left"
      ? r + 6 * scale + shoulder
      : tabPosition === "center"
        ? (w - tabW) / 2
        : w - r - 6 * scale - shoulder - tabW;

  const top = tabH;
  const bottom = tabH + h;
  const backPath = [
    `M 0 ${top + r}`,
    `Q 0 ${top} ${r} ${top}`,
    `L ${tabX - shoulder} ${top}`,
    `C ${tabX} ${top} ${tabX} 0 ${tabX + shoulder} 0`,
    `L ${tabX + tabW - shoulder} 0`,
    `C ${tabX + tabW} 0 ${tabX + tabW} ${top} ${tabX + tabW + shoulder} ${top}`,
    `L ${w - r} ${top}`,
    `Q ${w} ${top} ${w} ${top + r}`,
    `L ${w} ${bottom - r}`,
    `Q ${w} ${bottom} ${w - r} ${bottom}`,
    `L ${r} ${bottom}`,
    `Q 0 ${bottom} 0 ${bottom - r}`,
    "Z",
  ].join(" ");

  const baseRgb = hexToRgb(color);
  const paperRgb = hexToRgb(paperColor);
  const luma = (0.2126 * baseRgb[0] + 0.7152 * baseRgb[1] + 0.0722 * baseRgb[2]) / 255;

  const cssVars: Record<string, string | number> = {
    "--folder-rgb": baseRgb.join(", "),
    "--folder-base": `rgb(${baseRgb.join(", ")})`,
    "--folder-front-top": mixRgb(baseRgb, [255, 255, 255], 0.14),
    "--folder-front-bottom": mixRgb(baseRgb, [0, 0, 0], 0.14),
    "--folder-inside-top": mixRgb(baseRgb, [0, 0, 0], 0.18),
    "--folder-inside-bottom": mixRgb(baseRgb, [0, 0, 0], 0.34),
    "--folder-tab-ink": luma > 0.62 ? "rgba(0, 0, 0, 0.78)" : "rgba(241, 243, 246, 0.92)",
    "--folder-paper": `rgb(${paperRgb.join(", ")})`,
    "--folder-paper-ink": mixRgb(paperRgb, [0, 0, 0], 0.13),
    "--folder-paper-ink-strong": mixRgb(paperRgb, [0, 0, 0], 0.35),
    "--folder-paper-text": mixRgb(paperRgb, [0, 0, 0], 0.84),
    "--folder-w": `${w}px`,
    "--folder-h": `${h}px`,
    "--folder-tab-h": `${tabH}px`,
    "--folder-front-y": `${frontTop}px`,
    "--folder-front-h": `${frontH}px`,
    "--folder-r": `${r}px`,
    "--folder-front-radius": `${r}px`,
    "--folder-doc-w": `${docW}px`,
    "--folder-doc-h": `${docH}px`,
    "--folder-depth": `${Math.round(Math.max(w, h) * 5)}px`,
    "--folder-scale": scale,
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    setTilt({ rx: -ny * 4, ry: nx * 5 });
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setHoveredCard(null);
    setTilt({ rx: 0, ry: 0 });
  };

  const springConfig = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 260, damping: 22 };

  const mid = (count - 1) / 2;

  return (
    <div
      ref={rootRef}
      className={`folder-root ${className}`.trim()}
      data-mode="flap"
      data-variant="solid"
      data-theme={theme}
      data-open={isOpen ? "" : undefined}
      style={{ ...cssVars, ...style } as React.CSSProperties}
    >
      <motion.div
        className="folder-stage"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`${label} folder`}
        onClick={() => setOpenState(!isOpen)}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpenState(!isOpen);
          }
        }}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        animate={{
          rotateX: tilt.rx,
          rotateY: tilt.ry,
          scale: hovered && !isOpen ? 1.02 : 1,
        }}
        transition={springConfig}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Ambient shadow */}
        <span
          className="folder-layer folder-ground"
          aria-hidden="true"
          style={{
            transform: `translate3d(0, ${tabH + h}px, 0)`,
            opacity: isOpen ? 0.9 : hovered ? 0.85 : 0.72,
          }}
        />

        {/* Folder back + tab */}
        <div className="folder-layer folder-back" aria-hidden="true">
          <div className="folder-back-fill" style={{ clipPath: `path('${backPath}')` }} />
          <svg className="folder-back-rim" width={w} height={bottom} viewBox={`0 0 ${w} ${bottom}`}>
            <path className="folder-focus" d={backPath} />
          </svg>
          {label && (
            <span className="folder-tab-text" style={{ left: tabX, width: tabW }}>
              {label}
            </span>
          )}
        </div>

        {/* Project cards inside the folder */}
        {visibleItems.map((item, index) => {
          const offsetFromMid = index - mid;
          const restSpread = count > 5 ? 7 : 10;
          const restX = w / 2 - docW / 2 + offsetFromMid * restSpread * scale;
          const restY = frontTop + 8 * scale - (count - 1 - index) * 2.5 * scale;
          const restRotate = offsetFromMid * (count > 5 ? 2.2 : 2.8);

          const peekY = restY - 24 * scale - (hoveredCard === index ? 10 * scale : 0);
          const peekX = restX + offsetFromMid * 5 * scale;
          const peekRotate = offsetFromMid * 4;

          const spreadGap = Math.min(docW * 0.62, (w * 1.5) / Math.max(1, count));
          const openX = w / 2 - docW / 2 + offsetFromMid * spreadGap;
          const openY = tabH - docH * 0.5 - Math.abs(offsetFromMid) * 3.5 * scale;
          const openRotate = offsetFromMid * (count > 5 ? 3.8 : 5.2);

          const isCardHovered = hoveredCard === index;
          const targetX = isOpen ? openX : hovered ? peekX : restX;
          const targetY = isOpen
            ? openY - (isCardHovered ? 14 * scale : 0)
            : hovered
              ? peekY
              : restY;
          const targetRotate = isOpen
            ? openRotate * (isCardHovered ? 0.3 : 1)
            : hovered
              ? peekRotate
              : restRotate;
          const targetScale = isOpen && isCardHovered ? 1.06 : 1;

          return (
            <motion.div
              key={`${item.title ?? "doc"}-${index}`}
              className="folder-layer folder-item"
              data-folder-item={index}
              role={isOpen ? "button" : undefined}
              tabIndex={isOpen ? 0 : -1}
              style={{
                zIndex: isOpen && isCardHovered ? 35 : 10 + index,
                cursor: isOpen ? "pointer" : "inherit",
              }}
              animate={{
                x: targetX,
                y: targetY,
                rotate: targetRotate,
                scale: targetScale,
              }}
              transition={{
                ...springConfig,
                delay: reduceMotion ? 0 : isOpen ? index * 0.025 : 0,
              }}
              onPointerEnter={() => setHoveredCard(index)}
              onPointerLeave={() => setHoveredCard((prev) => (prev === index ? null : prev))}
              onClick={(event) => {
                if (!isOpen) return;
                event.stopPropagation();
                onItemClick?.(item, index);
              }}
              onKeyDown={(event) => {
                if (!isOpen || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                event.stopPropagation();
                onItemClick?.(item, index);
              }}
            >
              {item.image ? (
                <div className="folder-photo">
                  <img src={item.image} alt={item.alt ?? item.title ?? ""} draggable={false} />
                </div>
              ) : (
                <div className="folder-doc">
                  {item.title ? (
                    <span className="folder-doc-title">{item.title}</span>
                  ) : (
                    <span className="folder-doc-heading" />
                  )}
                  {item.description && <span className="folder-doc-text">{item.description}</span>}
                  <span className="folder-doc-line" style={{ width: "92%" }} />
                  <span className="folder-doc-line" style={{ width: "84%" }} />
                  <span className="folder-doc-block" />
                  <span className="folder-doc-line" style={{ width: "76%" }} />
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Hinged front flap */}
        <motion.div
          className="folder-layer folder-front"
          aria-hidden="true"
          style={{
            top: frontTop,
            transformOrigin: "50% 100%",
            zIndex: 40,
            transformPerspective: 900,
          }}
          animate={{
            rotateX: isOpen ? -56 : hovered ? -18 : 0,
            skewX: isOpen ? 0 : hovered ? 1.5 : 0,
          }}
          transition={springConfig}
        >
          <div className="folder-face folder-face-outer" />
        </motion.div>
      </motion.div>
    </div>
  );
}
