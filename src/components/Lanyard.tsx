import { useEffect, useRef, type CSSProperties } from "react";
import * as THREE from "three";
import "./Lanyard.css";

export type LanyardOrientation = "portrait" | "landscape";
export type LanyardImageFit = "cover" | "contain";
export type LanyardFinish = "glossy" | "matte" | "holographic" | "metallic";
export type LanyardAnchor = "left" | "center" | "right";
export type LanyardMetal = "graphite" | "silver" | "gold";

export interface LanyardProps {
  frontImage?: string;
  backImage?: string;
  imageFit?: LanyardImageFit;
  cardColor?: string;
  orientation?: LanyardOrientation;
  finish?: LanyardFinish;
  cornerRadius?: number;
  size?: number;
  anchor?: LanyardAnchor;
  strapLength?: number;
  strapImage?: string;
  strapColor?: string;
  strapWidth?: number;
  metal?: LanyardMetal;
  gravity?: number;
  damping?: number;
  elasticity?: number;
  breeze?: number;
  interactive?: boolean;
  intro?: boolean;
  className?: string;
  style?: CSSProperties;
}

const CARD_DIMENSIONS: Record<LanyardOrientation, [number, number]> = {
  portrait: [1.6, 2.25],
  landscape: [2.25, 1.6],
};

const ANCHOR_RATIOS: Record<LanyardAnchor, number> = {
  left: 0.27,
  center: 0.5,
  right: 0.73,
};

const CARD_THICKNESS = 0.018;
const CARD_BEVEL = 0.007;
const ROPE_JOINTS = 4;
const NODE_INV_MASS = 1 / 0.05;
const SUBSTEP_LIMIT = 1 / 960;
const SOLVER_PASSES = 2;
const BAND_SAMPLES = 72;
const CAMERA_FOV = 24;
const BASE_STRAP_WIDTH = 0.36;
const RING_RADIUS = 0.095;
const RING_TUBE = 0.0135;
const EYELET_RADIUS = 0.036;
const CLAMP_HEIGHT = 0.15;
const TEXTURE_WIDTH = 1024;
const FLIP_IMPULSE = 9;

const BAND_PROFILE_U = [0, 0.07, 0.93, 1];
const BAND_PROFILE_ANGLES = [-0.95, -0.28, 0.28, 0.95];

const FINISH_PRESETS: Record<
  LanyardFinish,
  {
    roughness: number;
    metalness: number;
    clearcoat: number;
    clearcoatRoughness: number;
    foil: number;
    anisotropy: number;
  }
> = {
  glossy: {
    roughness: 0.42,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    foil: 0,
    anisotropy: 0,
  },
  matte: {
    roughness: 0.85,
    metalness: 0,
    clearcoat: 0,
    clearcoatRoughness: 0.6,
    foil: 0,
    anisotropy: 0,
  },
  holographic: {
    roughness: 0.3,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    foil: 1,
    anisotropy: 0,
  },
  metallic: {
    roughness: 0.36,
    metalness: 0.75,
    clearcoat: 0.5,
    clearcoatRoughness: 0.18,
    foil: 0,
    anisotropy: 0.7,
  },
};

const METAL_PRESETS: Record<LanyardMetal, { color: string; roughness: number }> =
  {
    silver: { color: "#d9dce2", roughness: 0.16 },
    gold: { color: "#e4b965", roughness: 0.2 },
    graphite: { color: "#4d4f55", roughness: 0.28 },
  };

const HOLO_VERT_PREAMBLE = `
varying vec2 vHoloUv;
varying vec3 vHoloTangentX;
varying vec3 vHoloTangentY;
`;

const HOLO_VERT_BODY = `
vHoloUv = uv;
vHoloTangentX = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
vHoloTangentY = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
`;

const HOLO_FRAG_PREAMBLE = `
uniform float holoStrength;
uniform float holoAspect;
uniform vec3 holoKeyDir;
uniform vec3 holoFillDir;
uniform vec3 holoTopDir;
varying vec2 vHoloUv;
varying vec3 vHoloTangentX;
varying vec3 vHoloTangentY;

float holoHash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float holoLobe(float t, float center, float width) {
  float x = (t - center) / width;
  return max(0.0, 1.0 - x * x);
}

vec3 holoSpectrum(float t) {
  return vec3(
    holoLobe(t, 0.82, 0.32) + 0.4 * holoLobe(t, 0.02, 0.12),
    holoLobe(t, 0.5, 0.26),
    holoLobe(t, 0.18, 0.24)
  );
}

vec3 holoDiffraction(float u, float spacing) {
  vec3 acc = vec3(0.0);
  for (int m = 1; m <= 2; m++) {
    float order = float(m);
    float t = (spacing * abs(u) / order - 0.38) / 0.32;
    acc += holoSpectrum(t) / order;
  }
  return acc;
}

vec3 holoVoronoi(vec2 p) {
  vec2 cellBase = floor(p);
  float closest = 9.0;
  float second = 9.0;
  vec2 winId = cellBase;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = cellBase + vec2(float(i), float(j));
      vec2 site = cell + vec2(holoHash(cell), holoHash(cell + 7.31)) * 0.9 + 0.05;
      float d = length(site - p);
      if (d < closest) {
        second = closest;
        closest = d;
        winId = cell;
      } else if (d < second) {
        second = d;
      }
    }
  }
  return vec3(holoHash(winId + 3.17), holoHash(winId + 11.73), second - closest);
}
`;

const HOLO_FRAG_BODY = `
if (holoStrength > 0.0) {
  vec3 hView = normalize(vViewPosition);
  vec3 hNorm = normalize(normal);
  vec2 hCoord = vec2(vHoloUv.x, vHoloUv.y * holoAspect);
  vec3 shard = holoVoronoi(hCoord * 26.0);
  vec2 ray = hCoord - vec2(-1.6, 2.6 * holoAspect);
  float angle = atan(ray.y, ray.x) + (shard.x - 0.5) * 0.16;
  vec3 grating = normalize(vHoloTangentX * cos(angle) + vHoloTangentY * sin(angle));
  float spacing = 1.7 * (0.95 + shard.y * 0.1);
  vec3 rainbow = holoDiffraction(dot(holoKeyDir + hView, grating), spacing);
  rainbow += 0.6 * holoDiffraction(dot(holoTopDir + hView, grating), spacing);
  rainbow *= 0.8 + 0.2 * smoothstep(0.0, 0.04, shard.z);
  rainbow = max(rainbow - 0.35 * min(rainbow.r, min(rainbow.g, rainbow.b)), 0.0);

  vec2 grid = hCoord * 64.0;
  vec2 gCell = floor(grid);
  vec2 jitter = vec2(holoHash(gCell + 1.7), holoHash(gCell + 9.2));
  float flake = smoothstep(0.32, 0.06, length(fract(grid) - jitter * 0.6 - 0.2)) * step(0.45, holoHash(gCell + 4.4));
  vec3 facet = normalize(hNorm + (vHoloTangentX * (jitter.x - 0.5) + vHoloTangentY * (jitter.y - 0.5)) * 0.8);
  float glint = pow(max(dot(reflect(-holoKeyDir, facet), hView), 0.0), 28.0);
  glint += 0.7 * pow(max(dot(reflect(-holoTopDir, facet), hView), 0.0), 28.0);
  float pixelFilter = 1.0 - smoothstep(0.35, 0.9, max(fwidth(grid.x), fwidth(grid.y)));
  vec3 sparkle = flake * glint * pixelFilter * (vec3(0.7) + holoDiffraction(dot(holoKeyDir + hView, grating) + jitter.x * 0.4, spacing));

  float inkWeight = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  float foilMask = holoStrength * (0.08 + 0.92 * smoothstep(0.04, 0.7, inkWeight));
  float facing = clamp(dot(hNorm, hView), 0.0, 1.0);
  float tintStrength = clamp(dot(rainbow, vec3(0.4)), 0.0, 1.0);
  outgoingLight = outgoingLight * (1.0 - foilMask * (0.3 + 0.32 * tintStrength)) + (rainbow * 0.62 * (0.4 + 0.6 * facing) + sparkle * 1.6) * foilMask;
}
`;

type RgbTuple = [number, number, number];

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const parseCssRgb = (cssColor: string, fallback: RgbTuple): RgbTuple => {
  try {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return fallback;
    ctx.fillStyle = "#000000";
    ctx.fillStyle = cssColor;
    const normalized = ctx.fillStyle;
    if (normalized.startsWith("#")) {
      const hex = parseInt(normalized.slice(1), 16);
      return [
        ((hex >> 16) & 255) / 255,
        ((hex >> 8) & 255) / 255,
        (hex & 255) / 255,
      ];
    }
    const nums = normalized.match(/[\d.]+/g);
    if (!nums || nums.length < 3) return fallback;
    return [
      Number(nums[0]) / 255,
      Number(nums[1]) / 255,
      Number(nums[2]) / 255,
    ];
  } catch {
    return fallback;
  }
};

const rgbLuminance = (rgb: RgbTuple) =>
  0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];

const rgbToCss = (rgb: RgbTuple, alpha = 1) =>
  `rgba(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)}, ${alpha})`;

const mulberry32 = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const drawRoundedShape = (
  path: THREE.Path,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) => {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const k = r * 0.4477;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + r);
  path.lineTo(x + w, y + h - r);
  path.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h);
  path.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - r);
  path.lineTo(x, y + r);
  path.bezierCurveTo(x, y + k, x + k, y, x + r, y);
};

const fetchImage = (
  cache: Map<string, Promise<HTMLImageElement | null>>,
  url?: string,
): Promise<HTMLImageElement | null> => {
  if (!url) return Promise.resolve(null);
  const existing = cache.get(url);
  if (existing) return existing;
  const pending = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
  cache.set(url, pending);
  return pending;
};

interface CardSpec {
  width: number;
  height: number;
  radius: number;
  slot: { width: number; height: number; y: number };
  ringY: number;
  hangY: number;
}

const computeCardSpec = (
  orientation: LanyardOrientation,
  cornerRadius: number,
): CardSpec => {
  const [width, height] = CARD_DIMENSIONS[orientation] || CARD_DIMENSIONS.portrait;
  const radius = lerp(
    0.03,
    Math.min(width, height) * 0.2,
    clamp(cornerRadius, 0, 1),
  );
  const slot = { width: 0.34, height: 0.07, y: height / 2 - 0.13 };
  const ringY = height / 2 - 0.055;
  return { width, height, radius, slot, ringY, hangY: ringY + RING_RADIUS };
};

const createCardMeshes = (spec: CardSpec) => {
  const { width, height, radius, slot } = spec;
  const shape = new THREE.Shape();
  drawRoundedShape(
    shape,
    -width / 2 + CARD_BEVEL,
    -height / 2 + CARD_BEVEL,
    width - CARD_BEVEL * 2,
    height - CARD_BEVEL * 2,
    Math.max(radius - CARD_BEVEL, 0.005),
  );

  const slotHole = new THREE.Path();
  drawRoundedShape(
    slotHole,
    -slot.width / 2 - CARD_BEVEL,
    slot.y - slot.height / 2 - CARD_BEVEL,
    slot.width + CARD_BEVEL * 2,
    slot.height + CARD_BEVEL * 2,
    slot.height / 2 + CARD_BEVEL,
  );
  shape.holes.push(slotHole);

  const body = new THREE.ExtrudeGeometry(shape, {
    depth: CARD_THICKNESS,
    bevelEnabled: true,
    bevelThickness: CARD_BEVEL,
    bevelSize: CARD_BEVEL,
    bevelSegments: 5,
    curveSegments: 24,
  });
  body.translate(0, 0, -CARD_THICKNESS / 2);

  const face = new THREE.ShapeGeometry(shape, 24);
  const posAttr = face.getAttribute("position");
  const uvAttr = face.getAttribute("uv");
  for (let i = 0; i < posAttr.count; i++) {
    uvAttr.setXY(
      i,
      (posAttr.getX(i) + width / 2) / width,
      (posAttr.getY(i) + height / 2) / height,
    );
  }
  uvAttr.needsUpdate = true;
  return { body, face };
};

const createClampGeometry = (strapWidth: number) => {
  const shape = new THREE.Shape();
  const w = strapWidth * 1.16;
  drawRoundedShape(
    shape,
    -w / 2 + 0.014,
    -CLAMP_HEIGHT / 2 + 0.014,
    w - 0.028,
    CLAMP_HEIGHT - 0.028,
    0.024,
  );
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 6,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.01);
  return geo;
};

const createBandGeometry = (sampleCount: number) => {
  const cols = BAND_PROFILE_U.length;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(sampleCount * cols * 3), 3),
  );
  geo.setAttribute(
    "normal",
    new THREE.BufferAttribute(new Float32Array(sampleCount * cols * 3), 3),
  );
  geo.setAttribute(
    "uv",
    new THREE.BufferAttribute(new Float32Array(sampleCount * cols * 2), 2),
  );
  const indices: number[] = [];
  for (let i = 0; i < sampleCount - 1; i++) {
    for (let c = 0; c < cols - 1; c++) {
      const idx = i * cols + c;
      indices.push(idx, idx + cols, idx + 1, idx + 1, idx + cols, idx + cols + 1);
    }
  }
  geo.setIndex(indices);
  return geo;
};

const createStudioEnvironment = (renderer: THREE.WebGLRenderer) => {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0.035, 0.035, 0.04);
  const quad = new THREE.PlaneGeometry(1, 1);
  const tempMaterials: THREE.MeshBasicMaterial[] = [];

  const addSoftbox = (
    intensity: number,
    pos: [number, number, number],
    scale: [number, number],
    rotZ = 0,
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(intensity, intensity, intensity),
      side: THREE.DoubleSide,
    });
    tempMaterials.push(mat);
    const mesh = new THREE.Mesh(quad, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(scale[0], scale[1], 1);
    mesh.lookAt(0, 0, 0);
    mesh.rotateZ(rotZ);
    envScene.add(mesh);
  };

  addSoftbox(2.6, [0, 4.5, 8], [9, 4]);
  addSoftbox(6, [-5.5, 0.5, 7], [0.9, 14]);
  addSoftbox(4, [5, -0.5, 8], [0.6, 14]);
  addSoftbox(3.5, [0, -1, 9], [24, 0.35], Math.PI / 3);
  addSoftbox(2.5, [1, 2.5, 9], [24, 0.2], Math.PI / 3);
  addSoftbox(1.4, [0, 6, -6], [12, 4]);
  addSoftbox(0.5, [0, -7, 1], [16, 6]);
  addSoftbox(0.9, [8, 0, -2], [4, 10]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  quad.dispose();
  tempMaterials.forEach((m) => m.dispose());
  return rt;
};

const wrapCanvasTexture = (canvas: HTMLCanvasElement, anisotropy: number) => {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
};

const createGrainNormalMap = () => {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const rand = mulberry32(7);
  const field = Float32Array.from({ length: size * size }, () => rand());
  const sampleH = (x: number, y: number) => {
    let total = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        total +=
          field[((y + dy + size) % size) * size + ((x + dx + size) % size)];
      }
    }
    return (total / 9) * 1.6;
  };

  const imgData = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = sampleH((x - 1 + size) % size, y) - sampleH((x + 1) % size, y);
      const gy = sampleH(x, (y - 1 + size) % size) - sampleH(x, (y + 1) % size);
      const len = Math.hypot(gx, gy, 1);
      const idx = (y * size + x) * 4;
      imgData.data[idx] = ((gx / len) * 0.5 + 0.5) * 255;
      imgData.data[idx + 1] = ((gy / len) * 0.5 + 0.5) * 255;
      imgData.data[idx + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      imgData.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 7);
  return tex;
};

const createWeaveNormalMap = () => {
  const size = 128;
  const threads = 8;
  const rand = mulberry32(19);
  const fiber = Float32Array.from({ length: size * size }, () => rand());
  const ridge = (f: number) => Math.sqrt(Math.max(0, 1 - 4 * f * f));

  const heightAt = (x: number, y: number) => {
    const px = ((x % size) + size) % size;
    const py = ((y % size) + size) % size;
    const u = (px / size) * threads;
    const v = (py / size) * threads;
    const cu = Math.floor(u);
    const cv = Math.floor(v);
    const fu = u - cu - 0.5;
    const fv = v - cv - 0.5;
    const over = (cu + cv) % 2 === 0;
    const warp =
      ridge(fu) * (0.55 + 0.45 * Math.cos(fv * Math.PI * (over ? 1 : 0.6)));
    const weft =
      ridge(fv) * (0.55 + 0.45 * Math.cos(fu * Math.PI * (over ? 0.6 : 1)));
    return (
      (over ? Math.max(warp, weft * 0.7) : Math.max(weft, warp * 0.7)) +
      fiber[py * size + px] * 0.08
    );
  };

  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = (heightAt(x - 1, y) - heightAt(x + 1, y)) * 1.6;
      const gy = (heightAt(x, y - 1) - heightAt(x, y + 1)) * 1.6;
      const len = Math.hypot(gx, gy, 1);
      const idx = (y * size + x) * 4;
      pixels[idx] = ((gx / len) * 0.5 + 0.5) * 255;
      pixels[idx + 1] = ((gy / len) * 0.5 + 0.5) * 255;
      pixels[idx + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      pixels[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(pixels, size, size);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
};

const drawImageFitted = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  fit: LanyardImageFit,
) => {
  const scale = (fit === "contain" ? Math.min : Math.max)(
    w / img.width,
    h / img.height,
  );
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
};

const renderCardFace = (
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  color: RgbTuple,
  fit: LanyardImageFit,
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = rgbToCss(color);
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (img) drawImageFitted(ctx, img, canvas.width, canvas.height, fit);
};

const renderStrapCanvas = (
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  color: RgbTuple,
) => {
  const across = 192;
  const along = img
    ? Math.max(64, Math.round((img.width / img.height) * across))
    : across * 2;
  canvas.width = across;
  canvas.height = along;
  const ctx = canvas.getContext("2d");
  if (!ctx) return along / across;

  ctx.fillStyle = rgbToCss(color);
  ctx.fillRect(0, 0, across, along);

  if (img) {
    ctx.save();
    ctx.translate(across, 0);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(img, 0, 0, along, across);
    ctx.restore();
    return along / across;
  }

  const stitchInk: RgbTuple = rgbLuminance(color) > 0.5 ? [0, 0, 0] : [1, 1, 1];
  ctx.fillStyle = rgbToCss(stitchInk, 0.05);
  for (let y = 0; y < along; y += 4) ctx.fillRect(0, y, across, 1);
  ctx.fillStyle = rgbToCss(stitchInk, 0.2);
  for (let y = 0; y < along; y += 14) {
    ctx.fillRect(across * 0.075, y, 2, 8);
    ctx.fillRect(across * 0.925 - 2, y, 2, 8);
  }
  return along / across;
};

interface GrabState {
  local: THREE.Vector3;
  rotation: THREE.Quaternion;
  reach: number;
  from: THREE.Vector3;
  target: THREE.Vector3;
}

interface RigidBody {
  position: THREE.Vector3;
  previous: THREE.Vector3;
  velocity: THREE.Vector3;
  quaternion: THREE.Quaternion;
  previousQuaternion: THREE.Quaternion;
  angular: THREE.Vector3;
  mass: number;
  inverseInertia: THREE.Vector3;
  hang: THREE.Vector3;
}

interface PhysicsSim {
  nodes: THREE.Vector3[];
  previous: THREE.Vector3[];
  velocities: THREE.Vector3[];
  lengths: Float64Array;
  impulses: Float64Array;
  rest: number;
  anchor: THREE.Vector3;
  body: RigidBody;
  grab: GrabState | null;
  turn: number;
  twist: number;
  twistRaw: number;
  calm: number;
}

interface PhysicsParams {
  gravity: number;
  hold: number;
  stiffness: number;
  spring: number;
  bandDamping: number;
  linearDrag: number;
  angularDrag: number;
  air: number;
  broadside: number;
  spinAir: number;
  nodeDrag: number;
  nodeAir: number;
  twist: number;
  twistDamping: number;
  grip: number;
  gripDamping: number;
  breeze: number;
}

const initSimulation = (): PhysicsSim => {
  const vecList = () =>
    Array.from({ length: ROPE_JOINTS + 1 }, () => new THREE.Vector3());
  return {
    nodes: vecList(),
    previous: vecList(),
    velocities: vecList(),
    lengths: new Float64Array(ROPE_JOINTS),
    impulses: new Float64Array(ROPE_JOINTS),
    rest: 1,
    anchor: new THREE.Vector3(),
    body: {
      position: new THREE.Vector3(),
      previous: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      previousQuaternion: new THREE.Quaternion(),
      angular: new THREE.Vector3(),
      mass: 1,
      inverseInertia: new THREE.Vector3(1, 1, 1),
      hang: new THREE.Vector3(),
    },
    grab: null,
    turn: 0,
    twist: 0,
    twistRaw: 0,
    calm: 0,
  };
};

const scratchVec = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  d: new THREE.Vector3(),
  e: new THREE.Vector3(),
  f: new THREE.Vector3(),
  g: new THREE.Vector3(),
  pin: new THREE.Vector3(),
  q: new THREE.Quaternion(),
  r: new THREE.Quaternion(),
};

const applyWorldInvInertia = (
  body: RigidBody,
  vec: THREE.Vector3,
  out: THREE.Vector3,
) => {
  scratchVec.r.copy(body.quaternion).invert();
  out.copy(vec).applyQuaternion(scratchVec.r);
  out.set(
    out.x * body.inverseInertia.x,
    out.y * body.inverseInertia.y,
    out.z * body.inverseInertia.z,
  );
  return out.applyQuaternion(body.quaternion);
};

const integrateQuaternion = (q: THREE.Quaternion, w: THREE.Vector3) => {
  const { x: qx, y: qy, z: qz, w: qw } = q;
  q.x += 0.5 * (w.x * qw + w.y * qz - w.z * qy);
  q.y += 0.5 * (w.y * qw + w.z * qx - w.x * qz);
  q.z += 0.5 * (w.z * qw + w.x * qy - w.y * qx);
  q.w += 0.5 * (-w.x * qx - w.y * qy - w.z * qz);
  q.normalize();
};

const computeGeneralizedMass = (
  body: RigidBody,
  r: THREE.Vector3,
  normal: THREE.Vector3,
) => {
  const rCrossN = scratchVec.c.crossVectors(r, normal);
  return (
    1 / body.mass +
    rCrossN.dot(applyWorldInvInertia(body, rCrossN, scratchVec.d))
  );
};

const applyBodyImpulse = (
  body: RigidBody,
  r: THREE.Vector3,
  impulse: THREE.Vector3,
) => {
  body.position.addScaledVector(impulse, 1 / body.mass);
  integrateQuaternion(
    body.quaternion,
    applyWorldInvInertia(
      body,
      scratchVec.e.crossVectors(r, impulse),
      scratchVec.f,
    ),
  );
};

const solveRopeConstraint = (
  sim: PhysicsSim,
  idx: number,
  h: number,
  params: PhysicsParams,
) => {
  const { nodes, body } = sim;
  const nodeA = nodes[idx];
  const invMassA = idx === 0 ? 0 : NODE_INV_MASS;
  const isLast = idx === ROPE_JOINTS - 1;
  const arm = scratchVec.g;
  let nodeB = nodes[idx + 1];

  if (isLast) {
    arm.copy(body.hang).applyQuaternion(body.quaternion);
    nodeB = scratchVec.b.copy(body.position).add(arm);
  }

  const delta = scratchVec.a.subVectors(nodeB, nodeA);
  const dist = delta.length();
  const ext = dist - sim.rest;
  if (ext <= 0 || dist < 1e-9) return;

  const dir = delta.divideScalar(dist);
  const invMassB = isLast ? computeGeneralizedMass(body, arm, dir) : NODE_INV_MASS;
  const rate = (dist - sim.lengths[idx]) / h;
  const force =
    params.hold * Math.tanh((params.stiffness * ext) / params.hold) +
    params.spring * ext +
    params.bandDamping * Math.max(0, rate);

  const headroom = force * h * h - sim.impulses[idx];
  if (headroom <= 0) return;

  const lambda = Math.min(ext / (invMassA + invMassB), headroom);
  sim.impulses[idx] += lambda;
  if (invMassA) nodeA.addScaledVector(dir, lambda * invMassA);
  if (isLast) applyBodyImpulse(body, arm, dir.multiplyScalar(-lambda));
  else nodeB.addScaledVector(dir, -lambda * invMassB);
};

const solveGrabConstraint = (
  body: RigidBody,
  grab: GrabState,
  target: THREE.Vector3,
) => {
  const arm = scratchVec.g.copy(grab.local).applyQuaternion(body.quaternion);
  const delta = scratchVec.a.copy(target).sub(body.position).sub(arm);
  const dist = delta.length();
  if (dist < 1e-9) return;
  const dir = delta.divideScalar(dist);
  const lambda = dist / computeGeneralizedMass(body, arm, dir);
  applyBodyImpulse(body, arm, dir.multiplyScalar(lambda));
};

const resetHangingPose = (
  sim: PhysicsSim,
  spec: CardSpec,
  withIntroDrop: boolean,
) => {
  const { nodes, previous, velocities, body, anchor } = sim;
  nodes[0].copy(anchor);
  for (let i = 1; i <= ROPE_JOINTS; i++) {
    nodes[i].copy(nodes[i - 1]);
    if (withIntroDrop) nodes[i].x += sim.rest;
    else nodes[i].y -= sim.rest;
  }
  body.quaternion.identity();
  if (withIntroDrop) {
    body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  }
  body.hang.set(0, spec.hangY, 0);
  const hangWorld = scratchVec.a.copy(body.hang).applyQuaternion(body.quaternion);
  body.position.copy(nodes[ROPE_JOINTS]).sub(hangWorld);
  body.previous.copy(body.position);
  body.previousQuaternion.copy(body.quaternion);
  body.velocity.set(0, 0, 0);
  body.angular.set(0, 0, 0);
  for (let i = 0; i <= ROPE_JOINTS; i++) {
    previous[i].copy(nodes[i]);
    velocities[i].set(0, 0, 0);
  }
  sim.lengths.fill(sim.rest);
  sim.turn = 0;
  sim.twist = 0;
  sim.twistRaw = 0;
  sim.calm = 0;
};

const updateBodyInertia = (
  sim: PhysicsSim,
  spec: CardSpec,
  strapWorldLen: number,
) => {
  sim.rest = strapWorldLen / ROPE_JOINTS;
  const { width, height } = spec;
  const { body } = sim;
  const depth = CARD_THICKNESS + CARD_BEVEL * 2;
  body.mass = 1;
  body.inverseInertia.set(
    12 / (height * height + depth * depth),
    12 / (width * width + depth * depth),
    12 / (width * width + height * height),
  );
  body.hang.set(0, spec.hangY, 0);
};

const advancePhysics = (
  sim: PhysicsSim,
  dt: number,
  params: PhysicsParams,
  elapsed: number,
) => {
  const substeps = Math.max(1, Math.ceil(dt / SUBSTEP_LIMIT - 1e-6));
  const h = dt / substeps;
  const { nodes, previous, velocities, body } = sim;

  const windX =
    params.breeze *
    (Math.sin(elapsed * 0.53) * 0.7 + Math.sin(elapsed * 1.31 + 1.7) * 0.3) *
    3;
  const windZ = params.breeze * Math.sin(elapsed * 0.37 + 0.6) * 2;
  const { grab } = sim;
  const pinTarget = scratchVec.pin;

  const nodeDecay = Math.exp(-params.nodeDrag * h);
  const linearDecay = Math.exp(-params.linearDrag * h);
  const angularDecay = Math.exp(-params.angularDrag * h);

  for (let s = 0; s < substeps; s++) {
    for (let i = 1; i < ROPE_JOINTS; i++) {
      const vel = velocities[i];
      vel.y -= params.gravity * h;
      vel.x += windX * h;
      vel.z += windZ * h;
      previous[i].copy(nodes[i]);
      nodes[i].addScaledVector(vel, h);
    }

    body.previous.copy(body.position);
    body.previousQuaternion.copy(body.quaternion);
    const q = body.quaternion;

    if (grab) {
      const diffQ = scratchVec.q
        .copy(grab.rotation)
        .multiply(scratchVec.r.copy(q).invert());
      if (diffQ.w < 0) diffQ.set(-diffQ.x, -diffQ.y, -diffQ.z, -diffQ.w);
      const torque = scratchVec.a
        .set(diffQ.x, diffQ.y, diffQ.z)
        .multiplyScalar(2 * params.grip);
      torque.addScaledVector(body.angular, -params.gripDamping);
      body.angular.addScaledVector(
        applyWorldInvInertia(body, torque, scratchVec.b),
        h,
      );
    }

    const upAxis = scratchVec.a.set(0, 1, 0).applyQuaternion(q);
    const refForward = scratchVec.b.set(
      -upAxis.x * upAxis.z,
      -upAxis.y * upAxis.z,
      1 - upAxis.z * upAxis.z,
    );
    if (refForward.lengthSq() > 1e-3) {
      const cardFacing = scratchVec.d.set(0, 0, 1).applyQuaternion(q);
      const rawTwist = Math.atan2(
        scratchVec.e.crossVectors(refForward, cardFacing).dot(upAxis),
        refForward.dot(cardFacing),
      );
      let deltaTwist = rawTwist - sim.twistRaw;
      if (deltaTwist > Math.PI) deltaTwist -= Math.PI * 2;
      else if (deltaTwist < -Math.PI) deltaTwist += Math.PI * 2;
      sim.twist += deltaTwist;
      sim.twistRaw = rawTwist;
    }

    if (!grab) {
      const spinAlongUp = body.angular.dot(upAxis);
      body.angular.addScaledVector(
        upAxis,
        (params.twist * (sim.turn - sim.twist) -
          params.twistDamping * spinAlongUp) *
          h,
      );
    }

    body.velocity.y -= params.gravity * h;
    body.velocity.x += windX * 0.35 * h;
    body.velocity.z += windZ * 0.35 * h;
    body.position.addScaledVector(body.velocity, h);
    integrateQuaternion(
      body.quaternion,
      scratchVec.f.copy(body.angular).multiplyScalar(h),
    );

    sim.impulses.fill(0);
    if (grab) pinTarget.lerpVectors(grab.from, grab.target, (s + 1) / substeps);
    for (let pass = 0; pass < SOLVER_PASSES; pass++) {
      for (let i = 0; i < ROPE_JOINTS; i++) {
        solveRopeConstraint(sim, i, h, params);
      }
      if (grab) solveGrabConstraint(body, grab, pinTarget);
    }

    for (let i = 1; i < ROPE_JOINTS; i++) {
      const vel = velocities[i]
        .subVectors(nodes[i], previous[i])
        .divideScalar(h)
        .multiplyScalar(nodeDecay);
      vel.multiplyScalar(1 / (1 + params.nodeAir * vel.length() * h));
    }

    body.velocity.subVectors(body.position, body.previous).divideScalar(h);
    const dq = scratchVec.q
      .copy(body.previousQuaternion)
      .invert()
      .premultiply(body.quaternion);
    body.angular
      .set(dq.x, dq.y, dq.z)
      .multiplyScalar((2 / h) * (dq.w < 0 ? -1 : 1));

    const normal = scratchVec.a.set(0, 0, 1).applyQuaternion(body.quaternion);
    const normalVel = body.velocity.dot(normal);
    const tangentVel = scratchVec.b
      .copy(body.velocity)
      .addScaledVector(normal, -normalVel);
    tangentVel.multiplyScalar(1 / (1 + params.air * tangentVel.length() * h));
    body.velocity
      .copy(tangentVel)
      .addScaledVector(
        normal,
        normalVel / (1 + params.broadside * Math.abs(normalVel) * h),
      )
      .multiplyScalar(linearDecay);

    body.angular.multiplyScalar(
      angularDecay / (1 + params.spinAir * body.angular.length() * h),
    );
    if (body.velocity.lengthSq() > 3600) body.velocity.setLength(60);
    if (body.angular.lengthSq() > 1600) body.angular.setLength(40);

    nodes[ROPE_JOINTS]
      .copy(body.hang)
      .applyQuaternion(body.quaternion)
      .add(body.position);
    for (let i = 0; i < ROPE_JOINTS; i++) {
      sim.lengths[i] = nodes[i].distanceTo(nodes[i + 1]);
    }
  }

  if (grab) grab.from.copy(grab.target);

  let energy = body.velocity.lengthSq() + body.angular.lengthSq() * 0.3;
  for (let i = 1; i < ROPE_JOINTS; i++) {
    energy += velocities[i].lengthSq() * 0.05;
  }
  sim.calm = energy < 2e-4 ? sim.calm + dt : 0;
};

interface ResolvedLanyardSettings {
  frontImage?: string;
  backImage?: string;
  imageFit: LanyardImageFit;
  cardColor: string;
  orientation: LanyardOrientation;
  finish: LanyardFinish;
  cornerRadius: number;
  size: number;
  anchor: LanyardAnchor;
  strapLength: number;
  strapImage?: string;
  strapColor: string;
  strapWidth: number;
  metal: LanyardMetal;
  gravity: number;
  damping: number;
  elasticity: number;
  breeze: number;
  interactive: boolean;
  intro: boolean;
}

export default function Lanyard({
  frontImage,
  backImage,
  imageFit = "cover",
  cardColor = "#ffffff",
  orientation = "portrait",
  finish = "glossy",
  cornerRadius = 0.3,
  size = 0.6,
  anchor = "center",
  strapLength = 0.5,
  strapImage,
  strapColor = "#111111",
  strapWidth = 0.65,
  metal = "silver",
  gravity = 1,
  damping = 0.5,
  elasticity = 0.5,
  breeze = 0.5,
  interactive = true,
  intro = true,
  className = "",
  style,
}: LanyardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<ResolvedLanyardSettings>({
    frontImage,
    backImage,
    imageFit: imageFit === "contain" ? "contain" : "cover",
    cardColor,
    orientation: orientation === "landscape" ? "landscape" : "portrait",
    finish,
    cornerRadius,
    size,
    anchor,
    strapLength,
    strapImage,
    strapColor,
    strapWidth,
    metal,
    gravity,
    damping,
    elasticity,
    breeze,
    interactive,
    intro,
  });
  const applyFnRef = useRef<(() => void) | null>(null);

  settingsRef.current = {
    frontImage,
    backImage,
    imageFit: imageFit === "contain" ? "contain" : "cover",
    cardColor,
    orientation: orientation === "landscape" ? "landscape" : "portrait",
    finish,
    cornerRadius,
    size,
    anchor,
    strapLength,
    strapImage,
    strapColor,
    strapWidth,
    metal,
    gravity,
    damping,
    elasticity,
    breeze,
    interactive,
    intro,
  };

  useEffect(() => {
    applyFnRef.current?.();
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;

    const canvas = renderer.domElement;
    canvas.className = "lanyard-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();
    const envTarget = createStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 200);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(-2.5, 4, 6);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
    fillLight.position.set(3, -1, 4);
    scene.add(keyLight, fillLight);

    const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
    const loadedImgs: {
      front: HTMLImageElement | null;
      back: HTMLImageElement | null;
      strap: HTMLImageElement | null;
    } = {
      front: null,
      back: null,
      strap: null,
    };

    const frontCanvas = document.createElement("canvas");
    const backCanvas = document.createElement("canvas");
    const strapCanvas = document.createElement("canvas");
    const frontTexture = wrapCanvasTexture(frontCanvas, anisotropy);
    const backTexture = wrapCanvasTexture(backCanvas, anisotropy);
    const strapTexture = wrapCanvasTexture(strapCanvas, anisotropy);
    strapTexture.wrapS = THREE.ClampToEdgeWrapping;
    strapTexture.wrapT = THREE.RepeatWrapping;

    const grainMap = createGrainNormalMap();
    const weaveMap = createWeaveNormalMap();

    const holoUniforms = {
      holoStrength: { value: 0 },
      holoAspect: { value: 1.4 },
      holoKeyDir: { value: new THREE.Vector3() },
      holoFillDir: { value: new THREE.Vector3() },
      holoTopDir: { value: new THREE.Vector3() },
    };

    const attachHoloShader = (
      shader: THREE.WebGLProgramParametersWithUniforms,
    ) => {
      Object.assign(shader.uniforms, holoUniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${HOLO_VERT_PREAMBLE}`)
        .replace(
          "#include <project_vertex>",
          `#include <project_vertex>\n${HOLO_VERT_BODY}`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\n${HOLO_FRAG_PREAMBLE}`)
        .replace(
          "#include <opaque_fragment>",
          `${HOLO_FRAG_BODY}\n#include <opaque_fragment>`,
        );
    };

    const frontMat = new THREE.MeshPhysicalMaterial({
      map: frontTexture,
      normalMap: grainMap,
      normalScale: new THREE.Vector2(0.06, 0.06),
    });
    const backMat = new THREE.MeshPhysicalMaterial({
      map: backTexture,
      normalMap: grainMap,
      normalScale: new THREE.Vector2(0.06, 0.06),
    });
    frontMat.onBeforeCompile = attachHoloShader;
    backMat.onBeforeCompile = attachHoloShader;

    const edgeMat = new THREE.MeshPhysicalMaterial();
    const metalMat = new THREE.MeshStandardMaterial({ metalness: 1 });
    const bandMat = new THREE.MeshPhysicalMaterial({
      map: strapTexture,
      normalMap: weaveMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.68,
      sheen: 1,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0.32, 0.32, 0.34),
      side: THREE.DoubleSide,
    });

    const cardGroup = new THREE.Group();
    const bodyMesh = new THREE.Mesh(new THREE.BufferGeometry(), edgeMat);
    const frontMesh = new THREE.Mesh(new THREE.BufferGeometry(), frontMat);
    const backMesh = new THREE.Mesh(new THREE.BufferGeometry(), backMat);
    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(RING_RADIUS, RING_TUBE, 18, 72),
      metalMat,
    );
    ringMesh.rotation.y = Math.PI / 2 - 0.7;
    cardGroup.add(bodyMesh, frontMesh, backMesh, ringMesh);
    scene.add(cardGroup);

    const bandGeo = createBandGeometry(BAND_SAMPLES);
    const bandMesh = new THREE.Mesh(bandGeo, bandMat);
    bandMesh.frustumCulled = false;
    scene.add(bandMesh);

    const clampGroup = new THREE.Group();
    const clampMesh = new THREE.Mesh(
      createClampGeometry(BASE_STRAP_WIDTH),
      metalMat,
    );
    clampMesh.position.y = EYELET_RADIUS + CLAMP_HEIGHT / 2 - 0.004;
    const eyeletMesh = new THREE.Mesh(
      new THREE.TorusGeometry(EYELET_RADIUS, 0.0105, 14, 40),
      metalMat,
    );
    clampGroup.add(clampMesh, eyeletMesh);
    scene.add(clampGroup);

    const sim = initSimulation();
    const curveNodes: THREE.Vector3[] = [];
    const mouthPt = new THREE.Vector3();
    const tuckPt = new THREE.Vector3();
    const spline = new THREE.CatmullRomCurve3(curveNodes, false, "centripetal");
    const viewport = { width: 1, height: 1 };
    let spec = computeCardSpec("portrait", 0.3);
    let prevKeys: {
      layoutKey?: string;
      framingKey?: string;
      imageKey?: string;
      faceKey?: string;
      strapColor?: string;
      strapScale?: number;
    } = {};
    let strapWorldWidth = BASE_STRAP_WIDTH;
    let strapTileRatio = 2;
    let rafId = 0;
    let lastNow = performance.now();
    let elapsedTotal = 0;
    let isVisible = true;
    let isAlive = true;
    let initializedPose = false;
    let isHovering = false;
    let pressStart: {
      x: number;
      y: number;
      time: number;
      point: THREE.Vector3;
    } | null = null;
    let imageLoadToken = 0;
    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const getPhysicsParams = (): PhysicsParams => {
      const s = settingsRef.current;
      const g = 40 * clamp(s.gravity, 0, 3);
      const w = Math.max(g, 20);
      const springy = clamp(s.elasticity, 0, 1);
      const settle = clamp(s.damping, 0, 1);
      return {
        gravity: g,
        hold: w * lerp(2.2, 5.5, springy),
        stiffness: w * 10 * ROPE_JOINTS,
        spring: w * lerp(0.1, 0.4, springy) * ROPE_JOINTS,
        bandDamping: w * lerp(0.3, 0.08, springy) * ROPE_JOINTS,
        linearDrag: 0.25 * Math.pow(16, settle),
        angularDrag: 0.5 * Math.pow(12, settle),
        air: 0.15,
        broadside: 0.5,
        spinAir: 0.03,
        nodeDrag: 2,
        nodeAir: 0.2,
        twist: 30,
        twistDamping: 3,
        grip: 40,
        gripDamping: 6,
        breeze: reducedMotion ? 0 : clamp(s.breeze, 0, 1),
      };
    };

    const splinePoints = Array.from(
      { length: BAND_SAMPLES },
      () => new THREE.Vector3(),
    );
    const splineSides = Array.from(
      { length: BAND_SAMPLES },
      () => new THREE.Vector3(),
    );
    const bevelNormals = BAND_PROFILE_ANGLES.map((a) => [
      Math.cos(a),
      Math.sin(a),
    ]);
    const bandScratch = {
      tangent: new THREE.Vector3(),
      toCam: new THREE.Vector3(),
      basis: new THREE.Matrix4(),
      up: new THREE.Vector3(),
      across: new THREE.Vector3(),
      facing: new THREE.Vector3(),
      endAcross: new THREE.Vector3(),
    };

    const rebuildBandMesh = () => {
      const hangNode = sim.nodes[ROPE_JOINTS];
      const clipReach = EYELET_RADIUS + CLAMP_HEIGHT + 0.05;
      let guideIdx = ROPE_JOINTS - 1;
      while (
        guideIdx > 0 &&
        sim.nodes[guideIdx].distanceTo(hangNode) < clipReach * 1.1
      ) {
        guideIdx--;
      }

      const clampAxis = bandScratch.up.subVectors(sim.nodes[guideIdx], hangNode);
      if (clampAxis.lengthSq() < 1e-8) {
        clampAxis.set(0, 1, 0).applyQuaternion(sim.body.quaternion);
      }
      clampAxis.normalize();

      mouthPt.copy(hangNode).addScaledVector(clampAxis, clipReach);
      tuckPt
        .copy(hangNode)
        .addScaledVector(clampAxis, EYELET_RADIUS + CLAMP_HEIGHT * 0.35);

      curveNodes.length = 0;
      for (let i = 0; i <= guideIdx; i++) curveNodes.push(sim.nodes[i]);
      curveNodes.push(mouthPt, tuckPt);
      spline.updateArcLengths();

      for (let i = 0; i < BAND_SAMPLES; i++) {
        spline.getPointAt(i / (BAND_SAMPLES - 1), splinePoints[i]);
      }

      const totalLen = spline.getLength();
      const activeSpan = 1 - mouthPt.distanceTo(tuckPt) / Math.max(totalLen, 0.001);
      const posAttr = bandGeo.getAttribute("position");
      const normAttr = bandGeo.getAttribute("normal");
      const uvAttr = bandGeo.getAttribute("uv");
      const cols = BAND_PROFILE_U.length;
      const restLen = sim.rest * ROPE_JOINTS;
      const repeatCount = restLen / (strapWorldWidth * strapTileRatio);
      const dynWidth =
        strapWorldWidth /
        Math.pow(Math.max(1, totalLen / Math.max(restLen, 0.001)), 0.35);

      const { tangent, toCam, across, facing } = bandScratch;
      for (let i = 0; i < BAND_SAMPLES; i++) {
        tangent.subVectors(
          splinePoints[Math.min(BAND_SAMPLES - 1, i + 1)],
          splinePoints[Math.max(0, i - 1)],
        );
        if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0);
        tangent.normalize();

        toCam.subVectors(camera.position, splinePoints[i]).normalize();
        const side = splineSides[i].crossVectors(toCam, tangent);
        if (side.lengthSq() < 1e-10) {
          side.copy(i > 0 ? splineSides[i - 1] : scratchVec.a.set(1, 0, 0));
        }
        side.normalize();
        if (i > 0 && side.dot(splineSides[i - 1]) < 0) side.negate();

        const twistAngle =
          -sim.twist *
          Math.pow(Math.min(1, i / (BAND_SAMPLES - 1) / activeSpan), 1.3);
        facing.crossVectors(tangent, side);
        across
          .copy(side)
          .multiplyScalar(Math.cos(twistAngle))
          .addScaledVector(facing, Math.sin(twistAngle));
        facing.crossVectors(tangent, across);

        const pt = splinePoints[i];
        const vCoord = (1 - i / (BAND_SAMPLES - 1)) * repeatCount;
        for (let c = 0; c < cols; c++) {
          const vertIdx = i * cols + c;
          const lateralOffset = (BAND_PROFILE_U[c] - 0.5) * dynWidth;
          const [bCos, bSin] = bevelNormals[c];
          posAttr.setXYZ(
            vertIdx,
            pt.x + across.x * lateralOffset,
            pt.y + across.y * lateralOffset,
            pt.z + across.z * lateralOffset,
          );
          normAttr.setXYZ(
            vertIdx,
            facing.x * bCos + across.x * bSin,
            facing.y * bCos + across.y * bSin,
            facing.z * bCos + across.z * bSin,
          );
          uvAttr.setXY(vertIdx, BAND_PROFILE_U[c], vCoord);
        }
      }

      bandScratch.endAcross.copy(across);
      posAttr.needsUpdate = true;
      normAttr.needsUpdate = true;
      uvAttr.needsUpdate = true;

      across
        .copy(bandScratch.endAcross)
        .addScaledVector(clampAxis, -bandScratch.endAcross.dot(clampAxis))
        .normalize();
      facing.crossVectors(across, clampAxis).normalize();
      bandScratch.basis.makeBasis(across, clampAxis, facing);
      clampGroup.quaternion.setFromRotationMatrix(bandScratch.basis);
      clampGroup.position.copy(hangNode);
    };

    const drawScene = () => {
      cardGroup.position.copy(sim.body.position);
      cardGroup.quaternion.copy(sim.body.quaternion);
      rebuildBandMesh();
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isAlive) return;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - lastNow) / 1000));
      lastNow = now;
      elapsedTotal += dt;

      const params = getPhysicsParams();
      advancePhysics(sim, dt, params, elapsedTotal);

      const { body } = sim;
      if (
        !Number.isFinite(
          body.position.x + body.position.y + body.position.z + body.quaternion.w,
        )
      ) {
        sim.grab = null;
        resetHangingPose(sim, spec, false);
      }

      drawScene();
      const settled = sim.calm > 1.2 && !sim.grab && params.breeze === 0;
      if (isVisible && !settled) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (rafId || !isVisible || !isAlive) return;
      sim.calm = 0;
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const refreshFaces = () => {
      const s = settingsRef.current;
      const rgb = parseCssRgb(s.cardColor, [1, 1, 1]);
      const texW = TEXTURE_WIDTH;
      const texH = Math.round((TEXTURE_WIDTH * spec.height) / spec.width);
      if (frontCanvas.width !== texW || frontCanvas.height !== texH) {
        frontCanvas.width = texW;
        frontCanvas.height = texH;
        backCanvas.width = texW;
        backCanvas.height = texH;
        frontTexture.dispose();
        backTexture.dispose();
      }
      renderCardFace(frontCanvas, loadedImgs.front, rgb, s.imageFit);
      renderCardFace(
        backCanvas,
        loadedImgs.back || loadedImgs.front,
        rgb,
        s.imageFit,
      );
      frontTexture.needsUpdate = true;
      backTexture.needsUpdate = true;
      wakeLoop();
    };

    const refreshStrap = () => {
      const s = settingsRef.current;
      strapTileRatio = renderStrapCanvas(
        strapCanvas,
        loadedImgs.strap,
        parseCssRgb(s.strapColor, [0.07, 0.07, 0.07]),
      );
      weaveMap.repeat.set(2, 2 * strapTileRatio);
      strapTexture.dispose();
      strapTexture.needsUpdate = true;
      wakeLoop();
    };

    const updateFraming = () => {
      const s = settingsRef.current;
      const aspect = viewport.width / viewport.height;
      let viewH = spec.height / clamp(s.size, 0.15, 0.9);
      const minWidth = spec.width / 0.72;
      if (viewH * aspect < minWidth) viewH = minWidth / aspect;
      const viewW = viewH * aspect;

      camera.aspect = aspect;
      camera.position.set(
        0,
        0,
        viewH / 2 / Math.tan((CAMERA_FOV * Math.PI) / 360),
      );
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();

      holoUniforms.holoKeyDir.value
        .set(-2.5, 4, 6)
        .normalize()
        .transformDirection(camera.matrixWorldInverse);
      holoUniforms.holoFillDir.value
        .set(3, -1, 4)
        .normalize()
        .transformDirection(camera.matrixWorldInverse);
      holoUniforms.holoTopDir.value
        .set(0.5, 4.5, 8)
        .normalize()
        .transformDirection(camera.matrixWorldInverse);

      const anchorX = ((ANCHOR_RATIOS[s.anchor] ?? 0.5) - 0.5) * viewW;
      const anchorY = viewH / 2 + 0.2;
      const cardTopY =
        viewH / 2 - viewH * lerp(0.12, 0.42, clamp(s.strapLength, 0, 1));
      const hangTopY = cardTopY + (spec.hangY - spec.height / 2);

      sim.anchor.set(anchorX, anchorY, 0);
      updateBodyInertia(sim, spec, anchorY - hangTopY);
      sim.nodes[0].copy(sim.anchor);
      sim.previous[0].copy(sim.anchor);
    };

    const applySettings = () => {
      const s = settingsRef.current;
      const layoutKey = `${s.orientation}|${s.cornerRadius}`;
      if (layoutKey !== prevKeys.layoutKey) {
        spec = computeCardSpec(s.orientation, s.cornerRadius);
        const meshes = createCardMeshes(spec);
        bodyMesh.geometry.dispose();
        frontMesh.geometry.dispose();
        backMesh.geometry.dispose();
        bodyMesh.geometry = meshes.body;
        frontMesh.geometry = meshes.face;
        backMesh.geometry = meshes.face.clone();
        frontMesh.position.z = CARD_THICKNESS / 2 + CARD_BEVEL + 0.0006;
        backMesh.rotation.y = Math.PI;
        backMesh.position.z = -(CARD_THICKNESS / 2 + CARD_BEVEL + 0.0006);
        ringMesh.position.set(0, spec.ringY, 0);
        prevKeys.framingKey = "";
      }

      const framingKey = `${layoutKey}|${s.size}|${s.anchor}|${s.strapLength}|${viewport.width}|${viewport.height}`;
      if (framingKey !== prevKeys.framingKey) {
        updateFraming();
        if (!initializedPose) {
          resetHangingPose(sim, spec, s.intro && !reducedMotion);
          initializedPose = true;
        } else if (layoutKey !== prevKeys.layoutKey) {
          resetHangingPose(sim, spec, false);
        }
      }

      const imageKey = `${s.frontImage ?? ""}|${s.backImage ?? ""}|${s.strapImage ?? ""}`;
      if (imageKey !== prevKeys.imageKey) {
        const token = ++imageLoadToken;
        void Promise.all([
          fetchImage(imageCache, s.frontImage),
          fetchImage(imageCache, s.backImage),
          fetchImage(imageCache, s.strapImage),
        ]).then(([fImg, bImg, sImg]) => {
          if (!isAlive || token !== imageLoadToken) return;
          loadedImgs.front = fImg;
          loadedImgs.back = bImg;
          loadedImgs.strap = sImg;
          refreshFaces();
          refreshStrap();
        });
      }

      const faceKey = `${layoutKey}|${s.cardColor}|${s.imageFit}`;
      if (faceKey !== prevKeys.faceKey) refreshFaces();
      if (s.strapColor !== prevKeys.strapColor) refreshStrap();

      const preset = FINISH_PRESETS[s.finish] || FINISH_PRESETS.glossy;
      const cardRgb = parseCssRgb(s.cardColor, [1, 1, 1]);
      for (const mat of [frontMat, backMat]) {
        mat.roughness = preset.roughness;
        mat.metalness = preset.metalness;
        mat.clearcoat = preset.clearcoat;
        mat.clearcoatRoughness = preset.clearcoatRoughness;
        mat.anisotropy = preset.anisotropy;
      }
      holoUniforms.holoStrength.value = preset.foil;
      holoUniforms.holoAspect.value = spec.height / spec.width;

      edgeMat.color.setRGB(
        cardRgb[0] * 0.92,
        cardRgb[1] * 0.92,
        cardRgb[2] * 0.92,
        THREE.SRGBColorSpace,
      );
      edgeMat.roughness = Math.min(preset.roughness, 0.35);
      edgeMat.metalness = preset.metalness;
      edgeMat.clearcoat = 1;
      edgeMat.clearcoatRoughness = 0.08;

      const metalLook = METAL_PRESETS[s.metal] || METAL_PRESETS.silver;
      metalMat.color.set(metalLook.color);
      metalMat.roughness = metalLook.roughness;

      strapWorldWidth = BASE_STRAP_WIDTH * clamp(s.strapWidth, 0.4, 2);
      if (strapWorldWidth !== prevKeys.strapScale) {
        clampMesh.geometry.dispose();
        clampMesh.geometry = createClampGeometry(strapWorldWidth);
      }

      canvas.style.touchAction = s.interactive ? "pan-y" : "auto";
      prevKeys = {
        layoutKey,
        framingKey,
        imageKey,
        faceKey,
        strapColor: s.strapColor,
        strapScale: strapWorldWidth,
      };
      wakeLoop();
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const updateRayFromClient = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNdc, camera);
    };

    const hitTestCard = () => {
      cardGroup.updateMatrixWorld();
      const hits = raycaster.intersectObjects(
        [bodyMesh, frontMesh, backMesh],
        false,
      );
      return hits[0] ?? null;
    };

    const updateCursor = (next: string) => {
      if (canvas.style.cursor !== next) canvas.style.cursor = next;
    };

    const flipCard = (hitPoint: THREE.Vector3) => {
      const { body } = sim;
      const upAxis = scratchVec.a.set(0, 1, 0).applyQuaternion(body.quaternion);
      let dir = sim.turn > 0 ? -1 : 1;
      if (sim.turn === 0) {
        const camDir = scratchVec.c
          .subVectors(hitPoint, camera.position)
          .normalize();
        dir =
          scratchVec.b
            .subVectors(hitPoint, body.position)
            .cross(camDir)
            .dot(upAxis) < 0
            ? -1
            : 1;
      }
      sim.turn = sim.turn === 0 ? Math.PI * dir : 0;
      body.angular.addScaledVector(upAxis, FLIP_IMPULSE * dir);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!settingsRef.current.interactive || event.button > 0) return;
      updateRayFromClient(event.clientX, event.clientY);
      const hit = hitTestCard();
      if (!hit) return;

      sim.grab = {
        local: hit.point
          .clone()
          .sub(sim.body.position)
          .applyQuaternion(sim.body.quaternion.clone().invert()),
        rotation: sim.body.quaternion.clone(),
        reach: hit.distance,
        from: hit.point.clone(),
        target: hit.point.clone(),
      };
      pressStart = {
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
        point: hit.point.clone(),
      };
      canvas.setPointerCapture?.(event.pointerId);
      updateCursor("grabbing");
      event.preventDefault();
      wakeLoop();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!settingsRef.current.interactive) return;
      updateRayFromClient(event.clientX, event.clientY);
      if (sim.grab) {
        if (
          pressStart &&
          Math.hypot(
            event.clientX - pressStart.x,
            event.clientY - pressStart.y,
          ) > 6
        ) {
          pressStart = null;
        }
        raycaster.ray.at(sim.grab.reach, sim.grab.target);
        wakeLoop();
        return;
      }
      if (event.pointerType === "touch") return;
      isHovering = Boolean(hitTestCard());
      updateCursor(isHovering ? "grab" : "");
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!sim.grab) return;
      sim.grab = null;
      if (
        pressStart &&
        event.type === "pointerup" &&
        performance.now() - pressStart.time < 450
      ) {
        flipCard(pressStart.point);
      }
      pressStart = null;
      canvas.releasePointerCapture?.(event.pointerId);
      updateCursor(isHovering && event.pointerType !== "touch" ? "grab" : "");
      wakeLoop();
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (!settingsRef.current.interactive || event.touches.length !== 1) return;
      const t = event.touches[0];
      updateRayFromClient(t.clientX, t.clientY);
      if (hitTestCard()) event.preventDefault();
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);
    canvas.addEventListener("lostpointercapture", handlePointerUp);
    canvas.addEventListener("touchstart", handleTouchStart, { passive: false });

    const handleResize = () => {
      viewport.width = Math.max(1, container.clientWidth);
      viewport.height = Math.max(1, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(viewport.width, viewport.height, false);
      applySettings();
      drawScene();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = Boolean(entry?.isIntersecting);
      if (isVisible) wakeLoop();
    });
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      if (!document.hidden) wakeLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    applyFnRef.current = applySettings;
    handleResize();

    return () => {
      isAlive = false;
      cancelAnimationFrame(rafId);
      applyFnRef.current = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
      canvas.removeEventListener("lostpointercapture", handlePointerUp);
      canvas.removeEventListener("touchstart", handleTouchStart);

      [
        bodyMesh,
        frontMesh,
        backMesh,
        ringMesh,
        clampMesh,
        eyeletMesh,
        bandMesh,
      ].forEach((m) => m.geometry?.dispose());
      [frontMat, backMat, edgeMat, metalMat, bandMat].forEach((m) =>
        m.dispose(),
      );
      [
        frontTexture,
        backTexture,
        strapTexture,
        grainMap,
        weaveMap,
      ].forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`lanyard ${className}`.trim()}
      style={style}
    />
  );
}
