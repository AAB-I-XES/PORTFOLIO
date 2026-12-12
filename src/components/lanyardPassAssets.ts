import QRCode from "qrcode";
import emblemData from "./emblem-data.json";

export interface StudioPassTextures {
  frontImage: string;
  backImage: string;
  strapImage: string;
}

const CARD_W = 1024;
const CARD_H = 1440;
const INSTAGRAM_URL = "https://www.instagram.com/dibo__jyoti/";

function traceEmblemOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  scale: number,
) {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(scale, -scale);
  ctx.beginPath();

  for (const shape of emblemData) {
    shape.o.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    for (const hole of shape.h) {
      hole.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
  }

  const grad = ctx.createLinearGradient(-4.2, 2.6, 4.2, -2.6);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.38, "#cfd7e3");
  grad.addColorStop(0.68, "#838d9e");
  grad.addColorStop(1, "#f3f6fa");
  ctx.fillStyle = grad;
  ctx.fill("evenodd");
  ctx.restore();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawQrCode(
  ctx: CanvasRenderingContext2D,
  url: string,
  boxX: number,
  boxY: number,
  boxSize: number,
) {
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
  const moduleCount = qr.modules.size;
  const quietZone = 22;
  const gridSize = boxSize - quietZone * 2;
  const cell = gridSize / moduleCount;

  // High-contrast light backing for instant camera recognition
  ctx.save();
  drawRoundedRectPath(ctx, boxX, boxY, boxSize, boxSize, 18);
  ctx.fillStyle = "#f2f4f8";
  ctx.fill();

  ctx.fillStyle = "#08090c";
  const offsetX = boxX + quietZone;
  const offsetY = boxY + quietZone;
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qr.modules.get(row, col)) {
        const x = Math.floor(offsetX + col * cell);
        const y = Math.floor(offsetY + row * cell);
        const nextX = Math.floor(offsetX + (col + 1) * cell);
        const nextY = Math.floor(offsetY + (row + 1) * cell);
        ctx.fillRect(x, y, Math.max(1, nextX - x), Math.max(1, nextY - y));
      }
    }
  }
  ctx.restore();
}

function drawCardBase(ctx: CanvasRenderingContext2D) {
  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, "#101218");
  bg.addColorStop(0.5, "#090a0e");
  bg.addColorStop(1, "#06070a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.fillStyle = "rgba(241, 243, 246, 0.06)";
  for (let y = 240; y < CARD_H - 120; y += 36) {
    for (let x = 84; x <= CARD_W - 84; x += 36) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  ctx.strokeStyle = "rgba(241, 243, 246, 0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 200, CARD_W - 112, CARD_H - 256);
}

function createFrontTexture(fontLoaded: boolean): string {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const fontFamily = fontLoaded
    ? '"adelphi-pe-variable", "Familjen Grotesk", sans-serif'
    : "sans-serif";

  drawCardBase(ctx);

  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 26px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("DIBRAB // PASS 01", 92, 256);
  ctx.textAlign = "right";
  ctx.fillText("GUWAHATI, IN", CARD_W - 92, 256);

  ctx.strokeStyle = "rgba(241, 243, 246, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 302);
  ctx.lineTo(CARD_W - 92, 302);
  ctx.stroke();

  traceEmblemOnCanvas(ctx, CARD_W / 2, 600, 74);

  ctx.strokeStyle = "rgba(241, 243, 246, 0.16)";
  ctx.beginPath();
  ctx.moveTo(92, 900);
  ctx.lineTo(CARD_W - 92, 900);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#f1f3f6";
  ctx.font = `800 104px ${fontFamily}`;
  ctx.fillText("DIBYAJYOTI", 92, 1008);
  ctx.fillText("RABHA", 92, 1114);

  ctx.fillStyle = "#9aa4b2";
  ctx.font = `800 30px ${fontFamily}`;
  ctx.fillText("CREATIVE DEVELOPER & ILLUSTRATOR", 92, 1206);

  ctx.strokeStyle = "rgba(241, 243, 246, 0.14)";
  ctx.beginPath();
  ctx.moveTo(92, 1272);
  ctx.lineTo(CARD_W - 92, 1272);
  ctx.stroke();

  ctx.fillStyle = "#f1f3f6";
  ctx.font = `800 24px ${fontFamily}`;
  ctx.textAlign = "left";
  ctx.fillText("OPEN FOR SELECT WORK", 92, 1326);
  ctx.fillStyle = "#8b95a3";
  ctx.textAlign = "right";
  ctx.fillText("CLICK TO FLIP", CARD_W - 92, 1326);

  return canvas.toDataURL("image/png");
}

function createBackTexture(fontLoaded: boolean): string {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const fontFamily = fontLoaded
    ? '"adelphi-pe-variable", "Familjen Grotesk", sans-serif'
    : "sans-serif";

  drawCardBase(ctx);

  ctx.textBaseline = "middle";
  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 26px ${fontFamily}`;
  ctx.textAlign = "left";
  ctx.fillText("DISPATCH CREDENTIAL", 92, 256);
  ctx.textAlign = "right";
  ctx.fillText("2026", CARD_W - 92, 256);

  ctx.strokeStyle = "rgba(241, 243, 246, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 302);
  ctx.lineTo(CARD_W - 92, 302);
  ctx.stroke();

  const rows: Array<[string, string]> = [
    ["DIRECT MAIL", "RABHADIBYAJYOTI05@GMAIL.COM"],
    ["GITHUB", "GITHUB.COM/AAB-I-XES"],
    ["DISCIPLINES", "WEBGL · 3D · UI ENGINEERING"],
    ["STUDIO BASE", "GUWAHATI, ASSAM, INDIA"],
  ];

  rows.forEach(([label, value], index) => {
    const y = 372 + index * 140;
    ctx.textAlign = "left";
    ctx.fillStyle = "#8b95a3";
    ctx.font = `800 22px ${fontFamily}`;
    ctx.fillText(label, 92, y);

    ctx.fillStyle = "#f1f3f6";
    ctx.font = `800 36px ${fontFamily}`;
    ctx.fillText(value, 92, y + 48);

    ctx.strokeStyle = "rgba(241, 243, 246, 0.1)";
    ctx.beginPath();
    ctx.moveTo(92, y + 92);
    ctx.lineTo(CARD_W - 92, y + 92);
    ctx.stroke();
  });

  // Instagram QR block on bottom-right with matching handle metadata on bottom-left
  ctx.textAlign = "left";
  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 24px ${fontFamily}`;
  ctx.fillText("INSTAGRAM", 92, 1002);

  ctx.fillStyle = "#f1f3f6";
  ctx.font = `800 40px ${fontFamily}`;
  ctx.fillText("@DIBO__JYOTI", 92, 1054);

  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 22px ${fontFamily}`;
  ctx.fillText("SCAN QR TO FOLLOW", 92, 1110);

  traceEmblemOnCanvas(ctx, 162, 1252, 19);

  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 22px ${fontFamily}`;
  ctx.fillText("DIBRAB.STUDIO", 268, 1254);

  drawQrCode(ctx, INSTAGRAM_URL, CARD_W - 92 - 296, 976, 296);

  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 20px ${fontFamily}`;
  ctx.textAlign = "right";
  ctx.fillText("INSTAGRAM.COM/DIBO__JYOTI", CARD_W - 92, 1322);

  return canvas.toDataURL("image/png");
}

function createStrapTexture(fontLoaded: boolean): string {
  const w = 512;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const fontFamily = fontLoaded
    ? '"adelphi-pe-variable", "Familjen Grotesk", sans-serif'
    : "sans-serif";

  ctx.fillStyle = "#111318";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(241, 243, 246, 0.18)";
  ctx.fillRect(0, 10, w, 2);
  ctx.fillRect(0, h - 12, w, 2);

  ctx.fillStyle = "rgba(241, 243, 246, 0.72)";
  ctx.font = `800 32px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText("DIBRAB   //   STUDIO", w / 2, h / 2 + 1);

  return canvas.toDataURL("image/png");
}

let cachedPromise: Promise<StudioPassTextures> | null = null;

export function getStudioPassTextures(): Promise<StudioPassTextures> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    let fontLoaded = false;
    if (typeof document !== "undefined" && document.fonts) {
      try {
        await document.fonts.load('800 80px "adelphi-pe-variable"');
        fontLoaded = true;
      } catch {
        fontLoaded = false;
      }
      try {
        await document.fonts.ready;
      } catch {
        // Proceed gracefully
      }
    }

    return {
      frontImage: createFrontTexture(fontLoaded),
      backImage: createBackTexture(fontLoaded),
      strapImage: createStrapTexture(fontLoaded),
    };
  })();

  return cachedPromise;
}
