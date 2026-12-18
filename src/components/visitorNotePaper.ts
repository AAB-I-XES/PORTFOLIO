import emblemData from "./emblem-data.json";

export interface VisitorNotePaperTextures {
  frontSrc: string;
  backSrc: string;
}

const SHEET_W = 1024;
const SHEET_H = 1280;
const FONT_STACK = '"Familjen Grotesk", "Helvetica Neue", Arial, sans-serif';

let cachedNoteTextures: VisitorNotePaperTextures | null = null;

function drawEmblemInk(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  scale: number,
  color: string,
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
  ctx.fillStyle = color;
  ctx.fill("evenodd");
  ctx.restore();
}

function drawWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(" ");
  let line = "";
  let y = startY;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawRegistrationMarks(ctx: CanvasRenderingContext2D, pad: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const len = 18;
  const corners: Array<[number, number, number, number]> = [
    [pad, pad, 1, 1],
    [SHEET_W - pad, pad, -1, 1],
    [pad, SHEET_H - pad, 1, -1],
    [SHEET_W - pad, SHEET_H - pad, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * len);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * len, cy);
    ctx.stroke();
  }
  ctx.restore();
}

function renderFrontSheet(): string {
  const canvas = document.createElement("canvas");
  canvas.width = SHEET_W;
  canvas.height = SHEET_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Warm archival engineering stock
  ctx.fillStyle = "#f2ede2";
  ctx.fillRect(0, 0, SHEET_W, SHEET_H);

  // Subtle millimeter engineering dot grid
  ctx.fillStyle = "rgba(20, 22, 27, 0.08)";
  for (let gx = 48; gx <= SHEET_W - 48; gx += 32) {
    for (let gy = 48; gy <= SHEET_H - 48; gy += 32) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }

  // Faint border & corner calibration marks
  ctx.strokeStyle = "rgba(20, 22, 27, 0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, SHEET_W - 84, SHEET_H - 84);
  drawRegistrationMarks(ctx, 28, "rgba(20, 22, 27, 0.42)");

  const left = 84;
  const right = SHEET_W - 84;
  const innerW = right - left;

  // Top sheet header
  ctx.fillStyle = "#525c6b";
  ctx.font = `700 21px ${FONT_STACK}`;
  ctx.fillText("FIELD NOTE · B.TECH ECE", left, 108);

  const refLabel = "SHEET 02 // WORKBENCH";
  ctx.fillText(refLabel, right - ctx.measureText(refLabel).width, 108);

  ctx.strokeStyle = "rgba(20, 22, 27, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, 134);
  ctx.lineTo(right, 134);
  ctx.stroke();

  // Headline
  ctx.fillStyle = "#12141a";
  ctx.font = `800 60px ${FONT_STACK}`;
  ctx.fillText("NOTE FOR", left, 222);
  ctx.fillText("VISITORS", left, 288);

  // Decorative schematic trace badge on top-right
  ctx.save();
  ctx.strokeStyle = "rgba(20, 22, 27, 0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(right - 150, 210);
  ctx.lineTo(right - 74, 210);
  ctx.lineTo(right - 52, 232);
  ctx.lineTo(right, 232);
  ctx.stroke();
  ctx.fillStyle = "#12141a";
  ctx.beginPath();
  ctx.arc(right - 150, 210, 4.5, 0, Math.PI * 2);
  ctx.arc(right - 4, 232, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Personal note body
  ctx.fillStyle = "#262b35";
  ctx.font = `600 27px ${FONT_STACK}`;
  const afterNoteY = drawWrappedLines(
    ctx,
    "WELCOME TO MY WORKBENCH. AS AN ELECTRONICS & COMMUNICATION ENGINEERING STUDENT AT ASSAM SKILL UNIVERSITY, I BUILD SYSTEMS WHERE PHYSICAL HARDWARE MEETS EXPRESSIVE SOFTWARE.",
    left,
    356,
    innerW,
    39,
  );

  ctx.fillStyle = "#525c6b";
  ctx.font = `600 23px ${FONT_STACK}`;
  const afterSubY = drawWrappedLines(
    ctx,
    "HOLD & DRAG THIS SHEET TO CRUMPLE OR FOLD IT, THEN SCROLL DOWN TO INSPECT HARDWARE, CLOUD, WEB & ANDROID WORK.",
    left,
    afterNoteY + 14,
    innerW,
    33,
  );

  // Equal 4-pillar engineering ledger
  let rowY = Math.max(624, afterSubY + 34);
  const tracks = [
    {
      num: "01",
      title: "ELECTRONICS & ROBOTICS",
      detail: "ESP32 / STM32 · PCB & CIRCUITS · SENSORS · ACTUATORS",
    },
    {
      num: "02",
      title: "IOT & CLOUD TELEMETRY",
      detail: "MQTT · WEBSOCKETS · EDGE-TO-CLOUD · LIVE CONTROL",
    },
    {
      num: "03",
      title: "WEB ENGINEERING",
      detail: "REACT · TYPESCRIPT · THREE.JS · INTERACTIVE INTERFACES",
    },
    {
      num: "04",
      title: "ANDROID NATIVE",
      detail: "KOTLIN · JETPACK COMPOSE · BLE HARDWARE APPS",
    },
  ];

  for (const track of tracks) {
    ctx.strokeStyle = "rgba(20, 22, 27, 0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, rowY);
    ctx.lineTo(right, rowY);
    ctx.stroke();

    ctx.fillStyle = "#626d7e";
    ctx.font = `700 21px ${FONT_STACK}`;
    ctx.fillText(track.num, left, rowY + 42);

    ctx.fillStyle = "#12141a";
    ctx.font = `800 27px ${FONT_STACK}`;
    ctx.fillText(track.title, left + 54, rowY + 42);

    ctx.fillStyle = "#485261";
    ctx.font = `600 20px ${FONT_STACK}`;
    ctx.fillText(track.detail, left + 54, rowY + 76);

    rowY += 108;
  }

  ctx.strokeStyle = "rgba(20, 22, 27, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, rowY);
  ctx.lineTo(right, rowY);
  ctx.stroke();

  // Footer signature + emblem mark
  drawEmblemInk(ctx, left + 42, SHEET_H - 112, 10, "#14161b");

  ctx.fillStyle = "#12141a";
  ctx.font = `800 23px ${FONT_STACK}`;
  ctx.fillText("DIBYAJYOTI RABHA", left + 106, SHEET_H - 118);

  ctx.fillStyle = "#525c6b";
  ctx.font = `600 19px ${FONT_STACK}`;
  ctx.fillText("MANGALDAI, ASSAM · OPEN TO COLLABORATE", left + 106, SHEET_H - 88);

  return canvas.toDataURL("image/png");
}

function renderBackSheet(): string {
  const canvas = document.createElement("canvas");
  canvas.width = SHEET_W;
  canvas.height = SHEET_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#e8e2d4";
  ctx.fillRect(0, 0, SHEET_W, SHEET_H);

  // Clean schematic grid
  ctx.strokeStyle = "rgba(20, 22, 27, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 64; x <= SHEET_W - 64; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x, SHEET_H - 64);
    ctx.stroke();
  }
  for (let y = 64; y <= SHEET_H - 64; y += 64) {
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(SHEET_W - 64, y);
    ctx.stroke();
  }

  drawRegistrationMarks(ctx, 28, "rgba(20, 22, 27, 0.35)");

  const centerX = SHEET_W / 2;
  ctx.fillStyle = "#485261";
  ctx.font = `700 22px ${FONT_STACK}`;
  const header = "SYSTEMS TOPOLOGY · HARDWARE TO SCREEN";
  ctx.fillText(header, centerX - ctx.measureText(header).width / 2, 160);

  // System blocks connecting ECE Hardware -> IoT Cloud -> Web & Android
  const nodes = [
    { y: 310, title: "ELECTRONICS & ROBOTICS", sub: "MCU FIRMWARE · SENSORS · MOTOR CONTROL" },
    { y: 560, title: "IOT & CLOUD PIPELINE", sub: "MQTT TELEMETRY · SYNC · DEVICE STATE" },
    { y: 810, title: "WEB & ANDROID INTERFACES", sub: "REACT / THREE.JS · KOTLIN / COMPOSE" },
  ];

  ctx.strokeStyle = "rgba(20, 22, 27, 0.35)";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < nodes.length - 1; i++) {
    ctx.beginPath();
    ctx.moveTo(centerX, nodes[i].y + 84);
    ctx.lineTo(centerX, nodes[i + 1].y - 84);
    ctx.stroke();
  }

  for (const node of nodes) {
    ctx.fillStyle = "#f2ede2";
    ctx.strokeStyle = "#14161b";
    ctx.lineWidth = 2.5;
    ctx.fillRect(152, node.y - 84, SHEET_W - 304, 168);
    ctx.strokeRect(152, node.y - 84, SHEET_W - 304, 168);

    ctx.fillStyle = "#12141a";
    ctx.font = `800 28px ${FONT_STACK}`;
    ctx.fillText(node.title, centerX - ctx.measureText(node.title).width / 2, node.y - 6);

    ctx.fillStyle = "#525c6b";
    ctx.font = `600 20px ${FONT_STACK}`;
    ctx.fillText(node.sub, centerX - ctx.measureText(node.sub).width / 2, node.y + 34);
  }

  drawEmblemInk(ctx, centerX, SHEET_H - 180, 14, "rgba(20, 22, 27, 0.72)");

  ctx.fillStyle = "#485261";
  ctx.font = `700 20px ${FONT_STACK}`;
  const footer = "HOLD TO CRUMPLE · RELEASE TO UNFOLD";
  ctx.fillText(footer, centerX - ctx.measureText(footer).width / 2, SHEET_H - 96);

  return canvas.toDataURL("image/png");
}

export function getVisitorNotePaperTextures(): VisitorNotePaperTextures {
  if (cachedNoteTextures) return cachedNoteTextures;
  if (typeof document === "undefined") {
    return { frontSrc: "", backSrc: "" };
  }
  cachedNoteTextures = {
    frontSrc: renderFrontSheet(),
    backSrc: renderBackSheet(),
  };
  return cachedNoteTextures;
}
