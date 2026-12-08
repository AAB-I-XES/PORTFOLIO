import emblemData from "./emblem-data.json";

export interface StudioPassTextures {
  frontImage: string;
  backImage: string;
  strapImage: string;
}

const CARD_W = 1024;
const CARD_H = 1440;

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

function drawCardBase(ctx: CanvasRenderingContext2D) {
  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, "#101218");
  bg.addColorStop(0.5, "#090a0e");
  bg.addColorStop(1, "#06070a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle technical dot field
  ctx.fillStyle = "rgba(241, 243, 246, 0.06)";
  for (let y = 240; y < CARD_H - 120; y += 36) {
    for (let x = 84; x <= CARD_W - 84; x += 36) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Hairline inner frame below slot cutout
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

  // Header metadata
  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 26px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("DIBRAB // PASS 01", 92, 256);
  ctx.textAlign = "right";
  ctx.fillText("GUWAHATI, IN", CARD_W - 92, 256);

  // Horizontal hairline under header
  ctx.strokeStyle = "rgba(241, 243, 246, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 302);
  ctx.lineTo(CARD_W - 92, 302);
  ctx.stroke();

  // Center emblem
  traceEmblemOnCanvas(ctx, CARD_W / 2, 600, 74);

  // Middle divider
  ctx.strokeStyle = "rgba(241, 243, 246, 0.16)";
  ctx.beginPath();
  ctx.moveTo(92, 900);
  ctx.lineTo(CARD_W - 92, 900);
  ctx.stroke();

  // Holder name
  ctx.textAlign = "left";
  ctx.fillStyle = "#f1f3f6";
  ctx.font = `800 104px ${fontFamily}`;
  ctx.fillText("DIBYAJYOTI", 92, 1008);
  ctx.fillText("RABHA", 92, 1114);

  // Role subtitle
  ctx.fillStyle = "#9aa4b2";
  ctx.font = `800 30px ${fontFamily}`;
  ctx.fillText("CREATIVE DEVELOPER & ILLUSTRATOR", 92, 1206);

  // Footer micro bar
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
    const y = 396 + index * 164;
    ctx.textAlign = "left";
    ctx.fillStyle = "#8b95a3";
    ctx.font = `800 24px ${fontFamily}`;
    ctx.fillText(label, 92, y);

    ctx.fillStyle = "#f1f3f6";
    ctx.font = `800 38px ${fontFamily}`;
    ctx.fillText(value, 92, y + 54);

    ctx.strokeStyle = "rgba(241, 243, 246, 0.1)";
    ctx.beginPath();
    ctx.moveTo(92, y + 106);
    ctx.lineTo(CARD_W - 92, y + 106);
    ctx.stroke();
  });

  // Verification bars & small emblem at bottom
  traceEmblemOnCanvas(ctx, 180, 1200, 21);

  ctx.fillStyle = "#cfd6e0";
  const barWidths = [10, 4, 16, 6, 8, 22, 4, 12, 6, 18, 8, 4, 14, 10, 6, 20];
  let barX = 460;
  for (const w of barWidths) {
    ctx.fillRect(barX, 1158, w, 84);
    barX += w + 12;
  }

  ctx.fillStyle = "#8b95a3";
  ctx.font = `800 22px ${fontFamily}`;
  ctx.textAlign = "right";
  ctx.fillText("DIBRAB.STUDIO", CARD_W - 92, 1326);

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

  // Woven edge trim lines
  ctx.fillStyle = "rgba(241, 243, 246, 0.18)";
  ctx.fillRect(0, 10, w, 2);
  ctx.fillRect(0, h - 12, w, 2);

  // Subtle woven brand lettering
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
