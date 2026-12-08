import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";
import "./WarpText.css";

export type WarpLensMode = "bulge" | "pinch" | "swirl";

export interface WarpTextProps {
  text?: string;
  color?: string;
  warpStrength?: number;
  warpScale?: number;
  speed?: number;
  lens?: WarpLensMode;
  pointerInfluence?: number;
  pointerStrength?: number;
  idleDrift?: number;
  chromatic?: number;
  refraction?: number;
  ripple?: boolean;
  clickRipple?: boolean;
  intro?: boolean;
  fontSize?: string | number;
  fontWeight?: string | number;
  fontFamily?: string;
  fontVariationSettings?: string;
  letterSpacing?: string | number;
  lineHeight?: string | number;
  align?: "left" | "center";
  uppercase?: boolean;
  className?: string;
  style?: CSSProperties;
}

const LENS_MODE_MAP: Record<WarpLensMode, number> = {
  bulge: 0,
  pinch: 1,
  swirl: 2,
};

const INTRO_DURATION_MS = 1600;
const SHOCKWAVE_DURATION_S = 1.6;
const MAX_SHOCKWAVES = 4;

const VERTEX_SHADER = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uTextTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uTime;
uniform float uWarpStrength;
uniform float uWarpScale;
uniform float uSpeed;
uniform float uPointerInfluence;
uniform float uPointerStrength;
uniform float uRefraction;
uniform float uChromatic;
uniform float uRipple;
uniform float uMotion;
uniform float uLens;
uniform float uIntro;
uniform float uReveal;
uniform float uBackdrop;
uniform vec4 uClicks[4];

in vec2 vUv;
out vec4 fragColor;

float hash21(vec2 p) {
  vec2 q = fract(p * vec2(127.1, 311.7));
  q += dot(q, q + 34.57);
  return fract(q.x * q.y);
}

float valueNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 local = fract(p);
  vec2 ease = local * local * (3.0 - 2.0 * local);

  float v00 = hash21(cell);
  float v10 = hash21(cell + vec2(1.0, 0.0));
  float v01 = hash21(cell + vec2(0.0, 1.0));
  float v11 = hash21(cell + vec2(1.0, 1.0));

  return mix(mix(v00, v10, ease.x), mix(v01, v11, ease.x), ease.y);
}

float fbmNoise(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * valueNoise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

vec4 fetchText(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture(uTextTexture, uv);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float elapsed = uTime * uSpeed;
  float cellScale = max(uWarpScale, 0.001);

  vec2 flow = vec2(elapsed * 0.055, -elapsed * 0.045);
  float nx = fbmNoise(uv * cellScale * 3.1 + flow);
  float ny = fbmNoise((uv + 19.17) * cellScale * 3.4 - flow.yx);
  vec2 ambientOffset = (vec2(nx, ny) - 0.5) * (uWarpStrength * 0.045 * uMotion + uIntro * 0.18);

  vec2 delta = uv - uPointer;
  vec2 aspectDelta = vec2(delta.x * aspect, delta.y);
  float dist = length(aspectDelta);
  float radius = max(uPointerInfluence, 0.001);
  float normDist = clamp(dist / radius, 0.0, 1.0);
  float lensFalloff = smoothstep(radius, 0.0, dist) * uPointerActive;
  float domeCurve = normDist * (1.0 - normDist) * (1.0 - normDist) * 6.75 * uPointerActive;
  vec2 radialDir = dist > 0.0001 ? vec2(aspectDelta.x / aspect, aspectDelta.y) / dist : vec2(0.0);

  float wave = sin(dist * 28.0 - elapsed * 4.2) * 0.5 + 0.5;
  float rippleOffset = (wave - 0.5) * uRipple;
  vec2 lensOffset = radialDir * rippleOffset * domeCurve * uPointerStrength * 0.016;

  if (uLens > 1.5) {
    float angle = (1.0 - normDist) * (1.0 - normDist) * uPointerActive * uPointerStrength * 2.4;
    float s = sin(angle);
    float c = cos(angle);
    vec2 rotated = vec2(aspectDelta.x * c - aspectDelta.y * s, aspectDelta.x * s + aspectDelta.y * c);
    lensOffset += vec2(rotated.x / aspect, rotated.y) - delta;
  } else {
    float signDir = uLens > 0.5 ? -1.0 : 1.0;
    lensOffset -= radialDir * signDir * domeCurve * uPointerStrength * 0.045;
  }

  vec2 shockOffset = vec2(0.0);
  float shockGlow = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 hit = uClicks[i];
    if (hit.w <= 0.0) continue;
    vec2 hitDelta = uv - hit.xy;
    vec2 hitAspect = vec2(hitDelta.x * aspect, hitDelta.y);
    float hitDist = length(hitAspect);
    float age = hit.z;
    float ringPos = (hitDist - age * 0.9) / (0.06 + age * 0.06);
    float decay = 1.0 - smoothstep(0.0, 1.6, age);
    float pulse = exp(-ringPos * ringPos) * decay * smoothstep(0.0, 0.08, age) * hit.w;
    vec2 hitDir = hitDist > 0.0001 ? vec2(hitAspect.x / aspect, hitAspect.y) / hitDist : vec2(0.0);
    shockOffset -= hitDir * ringPos * pulse * 0.09;
    shockGlow += pulse;
  }

  vec2 totalBend = lensOffset + shockOffset;
  vec2 baseUv = uv + ambientOffset;
  vec2 refractionDir = ambientOffset + totalBend;
  float dirLen = length(refractionDir);
  refractionDir = dirLen > 0.00001 ? refractionDir / dirLen : vec2(0.7071, 0.7071);
  vec2 fringe = refractionDir * uRefraction * 0.16 * (0.35 + lensFalloff * 1.65 + uIntro * 3.0);
  float chromaticSpread = uChromatic * 0.5;

  vec3 accumColor = vec3(0.0);
  vec3 accumAlpha = vec3(0.0);
  vec3 weightSum = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    float stepFactor = 1.0 - float(i) / 3.0;
    vec4 sampleVal = fetchText(baseUv + totalBend * (1.0 + chromaticSpread * stepFactor) + fringe * stepFactor);
    vec3 spectral = vec3(max(stepFactor, 0.0), 1.0 - abs(stepFactor), max(-stepFactor, 0.0));
    accumColor += sampleVal.rgb * spectral;
    accumAlpha += sampleVal.a * spectral;
    weightSum += spectral;
  }

  accumColor /= weightSum;
  accumAlpha /= weightSum;
  float alpha = max(max(accumAlpha.r, accumAlpha.g), accumAlpha.b);
  vec3 finalRgb = accumColor + (alpha - accumAlpha) * uBackdrop;
  finalRgb = min(finalRgb + (lensFalloff + shockGlow * 0.5) * accumAlpha.g * 0.055, vec3(alpha));
  fragColor = vec4(finalRgb, alpha) * uReveal;
}
`;

const toCssUnit = (value: string | number): string =>
  typeof value === "number" ? `${value}px` : value;

const smoothStep01 = (t: number): number => t * t * (3 - 2 * t);

const computeLuminance = (cssColor: string): number => {
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return 1;
  ctx.fillStyle = cssColor;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

const measureTrackedWidth = (
  ctx: CanvasRenderingContext2D,
  line: string,
  tracking: number,
): number => {
  const glyphs = Array.from(line);
  const totalGlyphWidth = glyphs.reduce(
    (sum, glyph) => sum + ctx.measureText(glyph).width,
    0,
  );
  return totalGlyphWidth + Math.max(0, glyphs.length - 1) * tracking;
};

const drawTrackedLine = (
  ctx: CanvasRenderingContext2D,
  line: string,
  centerX: number,
  y: number,
  tracking: number,
  align: "left" | "center",
  leftPadding: number,
) => {
  const glyphs = Array.from(line);
  const lineW = measureTrackedWidth(ctx, line, tracking);
  let cursor = align === "left" ? leftPadding : centerX - lineW / 2;

  glyphs.forEach((glyph, idx) => {
    ctx.fillText(glyph, cursor, y);
    cursor +=
      ctx.measureText(glyph).width + (idx === glyphs.length - 1 ? 0 : tracking);
  });
};

interface RasterOptions {
  container: HTMLElement;
  width: number;
  height: number;
  dpr: number;
  text: string;
  color: string;
  fontSize: string | number;
  fontWeight: string | number;
  fontFamily: string;
  fontVariationSettings: string;
  letterSpacing: string | number;
  lineHeight: string | number;
  align: "left" | "center";
  uppercase: boolean;
}

const rasterizeTextTexture = ({
  container,
  width,
  height,
  dpr,
  text,
  color,
  fontSize,
  fontWeight,
  fontFamily,
  fontVariationSettings,
  letterSpacing,
  lineHeight,
  align,
  uppercase,
}: RasterOptions) => {
  const offscreen = document.createElement("canvas");
  offscreen.width = Math.max(1, Math.floor(width * dpr));
  offscreen.height = Math.max(1, Math.floor(height * dpr));
  offscreen.style.position = "absolute";
  offscreen.style.visibility = "hidden";
  offscreen.style.pointerEvents = "none";
  offscreen.style.fontVariationSettings = fontVariationSettings;

  const displayText = uppercase ? text.toUpperCase() : text;

  const probe = document.createElement("span");
  probe.textContent = displayText;
  Object.assign(probe.style, {
    position: "absolute",
    visibility: "hidden",
    pointerEvents: "none",
    whiteSpace: "pre",
    inset: "0 auto auto 0",
    color,
    fontFamily,
    fontSize: toCssUnit(fontSize),
    fontWeight: String(fontWeight),
    fontVariationSettings,
    letterSpacing: toCssUnit(letterSpacing),
    lineHeight: typeof lineHeight === "number" ? String(lineHeight) : lineHeight,
  });

  container.appendChild(probe);
  container.appendChild(offscreen);

  const computed = window.getComputedStyle(probe);
  let fontSizePx = parseFloat(computed.fontSize) || 96;
  const ink = computed.color || color;
  const resolvedFamily = computed.fontFamily || "sans-serif";
  const resolvedWeight = computed.fontWeight || String(fontWeight);
  let trackingPx =
    computed.letterSpacing === "normal"
      ? 0
      : parseFloat(computed.letterSpacing) || 0;
  let lineHeightPx = parseFloat(computed.lineHeight);
  if (!Number.isFinite(lineHeightPx)) {
    lineHeightPx =
      fontSizePx * (typeof lineHeight === "number" ? lineHeight : 0.92);
  }
  probe.remove();

  const ctx = offscreen.getContext("2d");
  if (!ctx) {
    offscreen.remove();
    return { canvas: offscreen, ink };
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const lines = String(displayText || "").split("\n");
  const applyCanvasFont = () => {
    ctx.font = `${resolvedWeight} ${fontSizePx}px ${resolvedFamily}`;
  };
  applyCanvasFont();

  const maxW = align === "left" ? width * 0.96 : width * 0.88;
  const maxH = height * 0.78;
  const widestLine = Math.max(
    ...lines.map((line) => measureTrackedWidth(ctx, line, trackingPx)),
    1,
  );
  const totalBlockH = Math.max(lineHeightPx * lines.length, 1);
  const scaleFactor = Math.min(1, maxW / widestLine, maxH / totalBlockH);

  if (scaleFactor < 1) {
    fontSizePx *= scaleFactor;
    trackingPx *= scaleFactor;
    lineHeightPx *= scaleFactor;
    applyCanvasFont();
  }

  const startY = height / 2 - (lineHeightPx * (lines.length - 1)) / 2;
  const leftInset = width * 0.012;
  lines.forEach((line, index) =>
    drawTrackedLine(
      ctx,
      line,
      width / 2,
      startY + index * lineHeightPx,
      trackingPx,
      align,
      leftInset,
    ),
  );

  offscreen.remove();
  return { canvas: offscreen, ink };
};

type RuntimeSettings = {
  text: string;
  color: string;
  warpStrength: number;
  warpScale: number;
  speed: number;
  pointerInfluence: number;
  pointerStrength: number;
  refraction: number;
  chromatic: number;
  ripple: boolean;
  clickRipple: boolean;
  idleDrift: number;
  lens: WarpLensMode;
  intro: boolean;
  fontSize: string | number;
  fontWeight: string | number;
  fontFamily: string;
  fontVariationSettings: string;
  letterSpacing: string | number;
  lineHeight: string | number;
  align: "left" | "center";
  uppercase: boolean;
};

const applyProgramUniforms = (program: Program, settings: RuntimeSettings) => {
  const { uniforms } = program;
  uniforms.uWarpStrength.value = settings.warpStrength;
  uniforms.uWarpScale.value = settings.warpScale;
  uniforms.uSpeed.value = settings.speed;
  uniforms.uPointerInfluence.value = settings.pointerInfluence;
  uniforms.uPointerStrength.value = settings.pointerStrength;
  uniforms.uRefraction.value = settings.refraction;
  uniforms.uChromatic.value = settings.chromatic;
  uniforms.uRipple.value = settings.ripple ? 1 : 0;
  uniforms.uLens.value = LENS_MODE_MAP[settings.lens] ?? 0;
};

export default function WarpText({
  text = "Bend the moment",
  color = "currentColor",
  warpStrength = 0.08,
  warpScale = 1.7,
  speed = 0.55,
  pointerInfluence = 0.42,
  pointerStrength = 0.38,
  refraction = 0.018,
  chromatic = 0,
  ripple = true,
  clickRipple = true,
  idleDrift = 0.2,
  lens = "bulge",
  intro = true,
  fontSize = "clamp(3rem, 10vw, 9rem)",
  fontWeight = 800,
  fontFamily = "inherit",
  fontVariationSettings = '"slnt" -5, "opsz" 18, "wght" 800',
  letterSpacing = "-0.06em",
  lineHeight = 0.9,
  align = "center",
  uppercase = true,
  className = "",
  style,
}: WarpTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<RuntimeSettings>({
    text,
    color,
    warpStrength,
    warpScale,
    speed,
    pointerInfluence,
    pointerStrength,
    refraction,
    chromatic,
    ripple,
    clickRipple,
    idleDrift,
    lens,
    intro,
    fontSize,
    fontWeight,
    fontFamily,
    fontVariationSettings,
    letterSpacing,
    lineHeight,
    align,
    uppercase,
  });
  const glContextRef = useRef<{
    program: Program;
    rasterize: () => Promise<void>;
  } | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    settingsRef.current = {
      text,
      color,
      warpStrength,
      warpScale,
      speed,
      pointerInfluence,
      pointerStrength,
      refraction,
      chromatic,
      ripple,
      clickRipple,
      idleDrift,
      lens,
      intro,
      fontSize,
      fontWeight,
      fontFamily,
      fontVariationSettings,
      letterSpacing,
      lineHeight,
      align,
      uppercase,
    };

    if (glContextRef.current) {
      applyProgramUniforms(glContextRef.current.program, settingsRef.current);
    }
  }, [
    text,
    color,
    warpStrength,
    warpScale,
    speed,
    pointerInfluence,
    pointerStrength,
    refraction,
    chromatic,
    ripple,
    clickRipple,
    idleDrift,
    lens,
    intro,
    fontSize,
    fontWeight,
    fontFamily,
    fontVariationSettings,
    letterSpacing,
    lineHeight,
    align,
    uppercase,
  ]);

  useEffect(() => {
    void glContextRef.current?.rasterize();
  }, [
    text,
    color,
    fontSize,
    fontWeight,
    fontFamily,
    fontVariationSettings,
    letterSpacing,
    lineHeight,
    align,
    uppercase,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const { gl } = renderer;
    gl.clearColor(0, 0, 0, 0);

    const canvas = gl.canvas;
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const texture = new Texture(gl, {
      generateMipmaps: false,
      premultiplyAlpha: true,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    const clicks: number[][] = Array.from({ length: MAX_SHOCKWAVES }, () => [
      0.5, 0.5, 0, 0,
    ]);
    let clickIndex = 0;

    let reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let introProgress = settingsRef.current.intro && !reduceMotion ? 0 : 1;

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTextTexture: { value: texture },
        uResolution: { value: new Float32Array([1, 1]) },
        uPointer: { value: new Float32Array([0.5, 0.5]) },
        uPointerActive: { value: 0 },
        uTime: { value: 0 },
        uWarpStrength: { value: settingsRef.current.warpStrength },
        uWarpScale: { value: settingsRef.current.warpScale },
        uSpeed: { value: settingsRef.current.speed },
        uPointerInfluence: { value: settingsRef.current.pointerInfluence },
        uPointerStrength: { value: settingsRef.current.pointerStrength },
        uRefraction: { value: settingsRef.current.refraction },
        uChromatic: { value: settingsRef.current.chromatic },
        uRipple: { value: settingsRef.current.ripple ? 1 : 0 },
        uMotion: { value: reduceMotion ? 0 : 1 },
        uLens: { value: LENS_MODE_MAP[settingsRef.current.lens] ?? 0 },
        uIntro: { value: 0 },
        uReveal: { value: 0 },
        uBackdrop: { value: 0 },
        uClicks: { value: clicks },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });

    let disposed = false;
    let contextLost = false;
    let isIntersecting = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let rasterRevision = 0;
    let textureReady = false;
    let prevTimestamp = 0;
    let frameCounter = 0;
    let cachedColor = "";
    const startTimestamp = performance.now();

    const pointerState = {
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5,
      active: 0,
      targetActive: 0,
    };

    const drawFrame = () => {
      if (disposed || contextLost) return;
      renderer.render({ scene: mesh });
    };

    const rasterize = async () => {
      const revision = ++rasterRevision;
      if (document.fonts) {
        try {
          await document.fonts.load('800 120px "adelphi-pe-variable"');
        } catch {
          // Font fallback continues cleanly
        }
        try {
          await document.fonts.ready;
        } catch {
          // Ignore font readiness errors
        }
      }
      if (disposed || contextLost || revision !== rasterRevision) return;

      const bounds = container.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cachedColor = window.getComputedStyle(container).color;
      const result = rasterizeTextTexture({
        container,
        width: bounds.width,
        height: bounds.height,
        dpr,
        ...settingsRef.current,
      });

      texture.image = result.canvas;
      texture.needsUpdate = true;
      program.uniforms.uBackdrop.value =
        computeLuminance(result.ink) < 0.5 ? 1 : 0;
      textureReady = true;
      drawFrame();
    };

    const handleResize = () => {
      if (disposed || contextLost) return;
      const bounds = container.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;

      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(bounds.width, bounds.height);
      program.uniforms.uResolution.value[0] = gl.drawingBufferWidth;
      program.uniforms.uResolution.value[1] = gl.drawingBufferHeight;
      drawFrame();
      void rasterize();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      pointerState.targetX = (event.clientX - bounds.left) / bounds.width;
      pointerState.targetY = 1 - (event.clientY - bounds.top) / bounds.height;
      pointerState.targetActive = 1;
    };

    const handlePointerLeave = () => {
      pointerState.targetActive = 0;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!settingsRef.current.clickRipple) return;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const slot = clicks[clickIndex];
      clickIndex = (clickIndex + 1) % clicks.length;
      slot[0] = (event.clientX - bounds.left) / bounds.width;
      slot[1] = 1 - (event.clientY - bounds.top) / bounds.height;
      slot[2] = 0;
      slot[3] = reduceMotion ? 0.35 : 1;
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      setWebglUnavailable(true);
    };

    const tick = (now: number) => {
      if (disposed || contextLost) return;

      const elapsed = (now - startTimestamp) * 0.001;
      const dt = prevTimestamp ? Math.min(now - prevTimestamp, 50) : 16;
      prevTimestamp = now;
      frameCounter += 1;

      if (textureReady && introProgress < 1) {
        introProgress = Math.min(1, introProgress + dt / INTRO_DURATION_MS);
      }
      const settle = 1 - introProgress;

      if (
        textureReady &&
        frameCounter % 15 === 0 &&
        window.getComputedStyle(container).color !== cachedColor
      ) {
        void rasterize();
      }

      const drift = Math.min(Math.max(settingsRef.current.idleDrift, 0), 1);
      const engaged = pointerState.targetActive > 0;
      const idleX = 0.5 + Math.sin(elapsed * 0.33) * (0.08 + drift * 0.2);
      const idleY = 0.5 + Math.cos(elapsed * 0.27) * (0.06 + drift * 0.2);
      const lerpFactor = 1 - Math.exp(-dt / (engaged ? 130 : 470));

      pointerState.x +=
        ((engaged ? pointerState.targetX : idleX) - pointerState.x) *
        lerpFactor;
      pointerState.y +=
        ((engaged ? pointerState.targetY : idleY) - pointerState.y) *
        lerpFactor;
      pointerState.active +=
        ((engaged ? 1 : drift) - pointerState.active) *
        (1 - Math.exp(-dt / 270));

      for (const click of clicks) {
        if (click[3] <= 0) continue;
        click[2] += dt / 1000;
        if (click[2] > SHOCKWAVE_DURATION_S) {
          click[3] = 0;
        }
      }

      program.uniforms.uPointer.value[0] = pointerState.x;
      program.uniforms.uPointer.value[1] = pointerState.y;
      program.uniforms.uPointerActive.value = reduceMotion
        ? pointerState.active * 0.35
        : pointerState.active;
      program.uniforms.uTime.value = reduceMotion ? 0 : elapsed;
      program.uniforms.uIntro.value = settle * settle * settle;
      program.uniforms.uReveal.value = textureReady
        ? smoothStep01(Math.min(1, introProgress / 0.45))
        : 0;

      drawFrame();
      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isIntersecting && !rafId) {
        rafId = requestAnimationFrame(tick);
      } else if (!isTabVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      if (reduceMotion) introProgress = 1;
      program.uniforms.uMotion.value = reduceMotion ? 0 : 1;
      drawFrame();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = Boolean(entry?.isIntersecting);
        if (isIntersecting && isTabVisible && !rafId) {
          rafId = requestAnimationFrame(tick);
        } else if (!isIntersecting && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(container);

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("webglcontextlost", handleContextLost, false);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery?.addEventListener("change", handleMotionChange);

    applyProgramUniforms(program, settingsRef.current);
    glContextRef.current = { program, rasterize };
    handleResize();
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      glContextRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery?.removeEventListener("change", handleMotionChange);

      if (!contextLost) {
        try {
          if (texture?.texture) gl.deleteTexture(texture.texture);
          geometry?.remove?.();
          program?.remove?.();
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {
          // Ignore disposal errors on already-torn-down contexts
        }
      }

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`warp-text ${className}`.trim()}
      style={style}
      role="img"
      aria-label={text}
    >
      {webglUnavailable && (
        <span
          className="warp-text__fallback"
          aria-hidden="true"
          style={{
            color,
            fontFamily,
            fontWeight,
            fontVariationSettings,
            fontSize: toCssUnit(fontSize),
            letterSpacing: toCssUnit(letterSpacing),
            lineHeight,
          }}
        >
          {uppercase ? text.toUpperCase() : text}
        </span>
      )}
    </div>
  );
}
