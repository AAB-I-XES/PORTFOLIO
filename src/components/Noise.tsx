import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import "./Noise.css";

const TILE = 256;
const TAU = Math.PI * 2;
const BLENDS = ["normal", "overlay", "soft-light", "multiply", "screen", "difference"] as const;

type BlendMode = (typeof BLENDS)[number];
type NoiseStyle = CSSProperties;

interface NoiseProps {
  opacity?: number;
  size?: number;
  fps?: number;
  blendMode?: BlendMode;
  contrast?: number;
  colored?: boolean;
  dust?: number;
  scratches?: number;
  scanlines?: number;
  flicker?: number;
  fixed?: boolean;
  fadeOnScroll?: boolean;
  zIndex?: number;
  className?: string;
  style?: NoiseStyle;
}

interface Scratch {
  x: number;
  age: number;
  life: number;
  weight: number;
  light: boolean;
  phase: number;
}

interface NoiseSettings {
  opacity: number;
  size: number;
  fps: number;
  flicker: number;
  dust: number;
  scratches: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const generator = (seed: number) => {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const paintTile = (contrast: number, colored: boolean) => {
  const canvas = document.createElement("canvas");
  canvas.width = TILE;
  canvas.height = TILE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the noise texture canvas.");

  const image = context.createImageData(TILE, TILE);
  const data = image.data;
  const random = generator(1013904223);
  const range = 0.5 + contrast * 1.1;
  const sample = () => clamp(0.5 + (random() + random() - 1) * range, 0, 1) * 255;

  for (let index = 0; index < data.length; index += 4) {
    const value = sample();
    data[index] = value;
    data[index + 1] = colored ? sample() : value;
    data[index + 2] = colored ? sample() : value;
    data[index + 3] = 255;
  }

  context.putImageData(image, 0, 0);
  return canvas;
};

const drawSpeck = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  tone: string,
  alpha: number,
) => {
  const lobes = 1 + Math.floor(Math.random() * 3);
  for (let index = 0; index < lobes; index += 1) {
    const offsetX = x + (Math.random() - 0.5) * radius * 1.4;
    const offsetY = y + (Math.random() - 0.5) * radius * 1.4;
    const size = radius * (0.55 + Math.random() * 0.5);
    const fill = context.createRadialGradient(offsetX, offsetY, 0, offsetX, offsetY, size);
    fill.addColorStop(0, `rgba(${tone}, ${alpha})`);
    fill.addColorStop(0.55, `rgba(${tone}, ${alpha * 0.85})`);
    fill.addColorStop(1, `rgba(${tone}, 0)`);
    context.fillStyle = fill;
    context.beginPath();
    context.arc(offsetX, offsetY, size, 0, TAU);
    context.fill();
  }
};

const drawHair = (context: CanvasRenderingContext2D, width: number, height: number) => {
  const x = Math.random() * width;
  const y = Math.random() * height;
  const length = 14 + Math.random() * 46;
  const angle = Math.random() * TAU;
  const bend = (Math.random() - 0.5) * length * 0.9;
  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;
  const controlX = (x + endX) / 2 - Math.sin(angle) * bend;
  const controlY = (y + endY) / 2 + Math.cos(angle) * bend;

  context.strokeStyle = `rgba(235, 238, 242, ${0.35 + Math.random() * 0.3})`;
  context.lineWidth = 0.6 + Math.random() * 0.7;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(controlX, controlY, endX, endY);
  context.stroke();
};

export default function Noise({
  opacity = 0.2,
  size = 1,
  fps = 24,
  blendMode = "overlay",
  contrast = 0.6,
  colored = false,
  dust = 0,
  scratches = 0,
  scanlines = 0,
  flicker = 0,
  fixed = false,
  fadeOnScroll = false,
  zIndex,
  className = "",
  style,
}: NoiseProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const urlRef = useRef("");
  const wakeRef = useRef<(() => void) | null>(null);
  const settings: NoiseSettings = {
    opacity: clamp(opacity, 0, 1),
    size: Math.max(0.5, size),
    fps: clamp(fps, 0, 60),
    flicker: clamp(flicker, 0, 1),
    dust: clamp(dust, 0, 1),
    scratches: clamp(scratches, 0, 1),
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const grain = grainRef.current;
    if (!grain) return;

    let alive = true;
    const canvas = paintTile(clamp(contrast, 0, 1), colored);
    canvas.toBlob((blob) => {
      if (!alive) return;
      if (!blob) {
        console.error("Unable to encode the noise texture.");
        return;
      }

      const previousUrl = urlRef.current;
      urlRef.current = URL.createObjectURL(blob);
      grain.style.backgroundImage = `url("${urlRef.current}")`;
      if (previousUrl) URL.revokeObjectURL(previousUrl);
    });

    return () => {
      alive = false;
    };
  }, [contrast, colored]);

  useEffect(() => {
    const root = rootRef.current;
    const grain = grainRef.current;
    const canvas = dustRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !grain || !canvas || !context) {
      throw new Error("Unable to initialize the noise overlay.");
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scratchList: Scratch[] = [];
    let frame = 0;
    let lastFrameTime = 0;
    let roll = 0;
    let visible = true;
    let alive = true;
    let width = 1;
    let height = 1;

    const paintDust = (currentSettings: NoiseSettings, step: number) => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (currentSettings.dust <= 0 && currentSettings.scratches <= 0 && scratchList.length === 0) return;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const area = (width * height) / 400000;

      if (currentSettings.dust > 0) {
        const specks = Math.round(currentSettings.dust * 42 * area * (0.6 + Math.random() * 0.8));
        for (let index = 0; index < specks; index += 1) {
          const light = Math.random() < 0.75;
          drawSpeck(
            context,
            Math.random() * width,
            Math.random() * height,
            0.6 + Math.random() ** 2.5 * 3.4,
            light ? "255, 250, 240" : "18, 14, 10",
            0.6 + Math.random() * 0.35,
          );
        }

        const hairs = Math.random() < currentSettings.dust * 0.7
          ? 1 + Math.floor(Math.random() * currentSettings.dust * 2.4)
          : 0;
        for (let index = 0; index < hairs; index += 1) drawHair(context, width, height);
      }

      if (step) {
        if (scratchList.length < 3 && Math.random() < currentSettings.scratches * 0.06) {
          scratchList.push({
            x: Math.random() * width,
            age: 0,
            life: 0.6 + Math.random() * 2.6,
            weight: 0.6 + Math.random() * 0.8,
            light: Math.random() < 0.7,
            phase: Math.random() * TAU,
          });
        }
        for (let index = scratchList.length - 1; index >= 0; index -= 1) {
          const scratch = scratchList[index];
          if (!scratch) continue;
          scratch.age += step;
          scratch.x += (Math.random() - 0.5) * 1.2;
          if (scratch.age >= scratch.life) scratchList.splice(index, 1);
        }
      }

      scratchList.forEach((scratch) => {
        const fade = Math.min(1, scratch.age / 0.15, (scratch.life - scratch.age) / 0.3);
        const alpha = (0.25 + Math.random() * 0.35) * fade;
        context.strokeStyle = scratch.light
          ? `rgba(255, 252, 245, ${alpha})`
          : `rgba(14, 11, 8, ${alpha})`;
        context.lineWidth = scratch.weight;
        context.beginPath();
        for (let y = 0; y <= height; y += 24) {
          const x = scratch.x + Math.sin(y * 0.012 + scratch.phase) * 1.4;
          if (y === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.stroke();
      });
    };

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, root.clientWidth);
      height = Math.max(1, root.clientHeight);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      paintDust(settingsRef.current, 0);
    };

    const tick = (now: number) => {
      frame = 0;
      if (!alive) return;
      const currentSettings = settingsRef.current;
      const rate = reduceMotion ? 0 : currentSettings.fps;
      if (rate > 0 && now - lastFrameTime >= 1000 / rate) {
        const step = lastFrameTime ? Math.min(0.2, (now - lastFrameTime) / 1000) : 1 / rate;
        lastFrameTime = now;
        const span = TILE * currentSettings.size;
        grain.style.backgroundPosition = `${(Math.random() * span).toFixed(1)}px ${(Math.random() * span).toFixed(1)}px`;
        grain.style.opacity = String(currentSettings.opacity * (1 - currentSettings.flicker * Math.random() * 0.7));
        roll = (roll + 1) % 3;
        linesRef.current?.style.setProperty("background-position", `0 ${roll}px`);
        paintDust(currentSettings, step);
      }
      if (visible && rate > 0) frame = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      paintDust(settingsRef.current, 0);
      if (frame || !alive || !visible || reduceMotion || settingsRef.current.fps <= 0) return;
      frame = window.requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const visibilityObserver = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
      else if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    visibilityObserver.observe(root);
    resize();
    wake();

    return () => {
      alive = false;
      window.cancelAnimationFrame(frame);
      wakeRef.current = null;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = "";
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !fadeOnScroll) return;

    const updateOpacity = () => {
      const scrollY = ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
      const progress = clamp(scrollY / (window.innerHeight * 0.9), 0, 1);
      root.style.opacity = String(0.25 + 0.75 * (1 - progress));
    };

    gsap.registerPlugin(ScrollSmoother);
    gsap.ticker.add(updateOpacity);
    updateOpacity();
    return () => {
      gsap.ticker.remove(updateOpacity);
    };
  }, [fadeOnScroll]);

  return (
    <div
      ref={rootRef}
      className={`noise${fixed ? " noise--fixed" : ""}${className ? ` ${className}` : ""}`}
      style={{ zIndex, ...style }}
      aria-hidden="true"
    >
      <div
        ref={grainRef}
        className="noise__grain"
        style={{
          opacity: settings.opacity,
          mixBlendMode: blendMode,
          backgroundSize: `${TILE * settings.size}px ${TILE * settings.size}px`,
        }}
      />
      <canvas ref={dustRef} className="noise__dust" />
      {scanlines > 0 && (
        <div
          ref={linesRef}
          className="noise__lines"
          style={{ opacity: clamp(scanlines, 0, 1), mixBlendMode: blendMode }}
        />
      )}
    </div>
  );
}
