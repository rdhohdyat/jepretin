import { FILTERS, type FilterExtra } from "./filters";
import { FRAMES, type FrameDef, type Motif } from "./frames";
import { filterPixels } from "./pixelFilter";

export interface StickerItem {
  id: string;
  type: "png" | "text";
  value: string;
  color: string;
  scale: number;
  rotation: number; // Degrees
  // Both are fractions of the print width, so a taller footer keeps stickers in place.
  x: number;
  y: number;
}

export interface Caption {
  text: string;
  date: string;
}

export function dimensions(layout: string, captioned = false) {
  const columns = layout === "grid" ? 2 : 1;
  const rows =
    layout === "classic"
      ? 4
      : layout === "trio"
        ? 3
        : layout === "grid"
          ? 2
          : 1;
  const padding = 60;
  const gap = 48;
  const width = 1200;
  const cellW = (width - padding * 2 - gap * (columns - 1)) / columns;
  const cellH = (cellW * 3) / 4;
  const footer = captioned ? 220 : layout === "polaroid" ? 150 : padding;
  const height = padding + rows * cellH + (rows - 1) * gap + footer;
  return { columns, rows, width, height, cellW, cellH, gap, padding, footer };
}

export async function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

type Context = CanvasRenderingContext2D;
function background(ctx: Context, frame: FrameDef, w: number, h: number) {
  const pattern = frame.value;
  if (frame.type === "gradient") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#FF5A5F");
    g.addColorStop(1, "#FFD23F");
    ctx.fillStyle = g;
  } else ctx.fillStyle = frame.previewStyle.backgroundColor as string;
  ctx.fillRect(0, 0, w, h);
  if (frame.type !== "pattern") return;
  const step = pattern === "hearts" ? 40 : 60;
  ctx.fillStyle = pattern === "hearts" ? "#ff85a1" : "#fffdf9";
  for (let y = 0; y < h; y += step)
    for (let x = 0; x < w; x += step) {
      if (pattern !== "polkadot" && ((x + y) / step) % 2) continue;
      if (pattern === "checkerboard") ctx.fillRect(x, y, step, step);
      else {
        ctx.beginPath();
        ctx.arc(
          x + step / 2,
          y + step / 2,
          pattern === "hearts" ? 6 : 8,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
}

function effects(
  ctx: Context,
  extras: FilterExtra[],
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (const extra of extras) {
    if (extra === "grain") {
      const tile = document.createElement("canvas");
      tile.width = tile.height = 96;
      const t = tile.getContext("2d")!;
      const noise = t.createImageData(96, 96);
      for (let i = 0; i < noise.data.length; i += 4) {
        noise.data[i] =
          noise.data[i + 1] =
          noise.data[i + 2] =
            Math.random() * 255;
        noise.data[i + 3] = 35;
      }
      t.putImageData(noise, 0, 0);
      ctx.fillStyle = ctx.createPattern(tile, "repeat")!;
      ctx.fillRect(x, y, w, h);
    } else if (extra === "glitch" || extra === "vhs-lines") {
      for (let i = 0; i < 14; i++) {
        const top = y + Math.floor((h - 9) * Math.random());
        const shift = Math.round(Math.random() * 36 - 18);
        ctx.drawImage(ctx.canvas, x, top, w, 7, x + shift, top, w, 7);
        ctx.fillStyle = extra === "glitch" ? "#00eeff44" : "#ffffff30";
        ctx.fillRect(x, top, w, 3);
      }
    } else if (extra === "cctv-scanlines") {
      ctx.fillStyle = "#0003";
      for (let j = 0; j < h; j += 5) ctx.fillRect(x, y + j, w, 2);
    } else if (extra === "thermal") {
      const g = ctx.createLinearGradient(x, y + h, x, y);
      g.addColorStop(0, "#16228399");
      g.addColorStop(0.6, "#f7342166");
      g.addColorStop(1, "#ffe05266");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    } else {
      const g = ctx.createRadialGradient(
        x + w / 2,
        y + h / 2,
        0,
        x + w / 2,
        y + h / 2,
        w * 0.7,
      );
      g.addColorStop(0, extra === "flash-overlay" ? "#ffffff50" : "#ffb6c100");
      g.addColorStop(1, extra === "flash-overlay" ? "#ffffff00" : "#ff619780");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    }
  }
  ctx.restore();
}

// The slow part. It only depends on the photos and the filter, so other edits stay quick.
export async function renderPhotos(
  layout: string,
  photos: string[],
  filterId: string,
) {
  const { cellW, cellH } = dimensions(layout);
  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const images = await Promise.all(photos.map(loadImage));
  return images.map((image) => {
    const cell = document.createElement("canvas");
    cell.width = cellW;
    cell.height = cellH;
    const ctx = cell.getContext("2d")!;
    ctx.drawImage(image, 0, 0, cellW, cellH);
    if (filter.canvasFilter !== "none") {
      const pixels = ctx.getImageData(0, 0, cellW, cellH);
      filterPixels(pixels.data, filter.canvasFilter);
      ctx.putImageData(pixels, 0, 0);
    }
    if (filter.extras) effects(ctx, filter.extras, 0, 0, cellW, cellH);
    return cell;
  });
}

function drawMotif(
  ctx: Context,
  motif: Motif,
  x: number,
  y: number,
  size: number,
  degrees: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.scale(size / 24, size / 24);
  ctx.translate(-12, -12);
  ctx.fillStyle = motif.color;
  ctx.fill(new Path2D(motif.path));
  ctx.restore();
}

// Lines the margins and the gaps between photos, leaving the caption area clear.
function ornaments(
  ctx: Context,
  motifs: Motif[],
  size: ReturnType<typeof dimensions>,
) {
  const { width, height, padding, gap, cellW, cellH, rows, columns } = size;
  const edge = padding / 2;
  let count = 0;
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    const steps = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 95));
    for (let i = 0; i < steps; i++) {
      const at = i / steps;
      drawMotif(
        ctx,
        motifs[count % motifs.length],
        x1 + (x2 - x1) * at,
        y1 + (y2 - y1) * at,
        38,
        count++ % 2 ? 12 : -12,
      );
    }
  };
  const right = width - edge;
  const bottom = height - edge;
  line(edge, edge, right, edge);
  line(right, edge, right, bottom);
  line(right, bottom, edge, bottom);
  line(edge, bottom, edge, edge);
  for (let row = 1; row < rows; row++) {
    const y = padding + row * (cellH + gap) - gap / 2;
    line(edge + 95, y, right - 47, y);
  }
  for (let column = 1; column < columns; column++) {
    const x = padding + column * (cellW + gap) - gap / 2;
    for (let row = 0; row < rows; row++) {
      const top = padding + row * (cellH + gap);
      line(x, top + 50, x, top + cellH);
    }
  }
}

function drawCaption(
  ctx: Context,
  frame: FrameDef,
  { text, date }: Caption,
  width: number,
  height: number,
  footer: number,
) {
  const center = height - footer / 2 - (frame.type === "theme" ? 18 : 0);
  const limit = width - 280;
  const lines = [
    { value: text, font: '700 88px "Caveat", cursive', shift: date ? -26 : 0 },
    {
      value: date,
      font: '700 34px "Plus Jakarta Sans Variable", sans-serif',
      shift: text ? 42 : 0,
    },
  ].filter((line) => line.value);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (frame.type === "pattern" || frame.type === "gradient") {
    const widths = lines.map((line) => {
      ctx.font = line.font;
      return Math.min(limit, ctx.measureText(line.value).width);
    });
    const w = Math.max(...widths) + 72;
    const h = lines.length > 1 ? 156 : text ? 112 : 76;
    ctx.fillStyle = "#FFFAEE";
    ctx.fillRect((width - w) / 2, center - h / 2, w, h);
  }
  ctx.fillStyle = frame.ink ?? "#172448";
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillText(line.value, width / 2, center + line.shift, limit);
  }
  ctx.restore();
}

export function composePrint(
  layout: string,
  cells: HTMLCanvasElement[],
  frameId: string,
  caption: Caption,
) {
  const captioned = Boolean(caption.text || caption.date);
  const size = dimensions(layout, captioned);
  const { columns, width, height, cellW, cellH, gap, padding, footer } = size;
  const frame = FRAMES.find((f) => f.id === frameId) ?? FRAMES[0];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  background(ctx, frame, width, height);
  if (frame.motifs) ornaments(ctx, frame.motifs, size);
  cells.forEach((cell, i) => {
    const x = padding + (cellW + gap) * (i % columns);
    const y = padding + (cellH + gap) * Math.floor(i / columns);
    ctx.drawImage(cell, x, y);
  });
  if (captioned) drawCaption(ctx, frame, caption, width, height, footer);
  return canvas;
}

export const STORY_COLORS = [
  { name: "Kobalt", value: "#3046CE" },
  { name: "Kuning", value: "#FFDA46" },
  { name: "Merah muda", value: "#FFB3C6" },
  { name: "Hijau muda", value: "#BDE3CF" },
  { name: "Tinta", value: "#172448" },
];

// The print stays inside the area Instagram and TikTok leave free of their own buttons.
export function renderStory(print: HTMLCanvasElement, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1080, 1920);
  const sparkle = FRAMES.find((f) => f.id === "bestie")!.motifs![1];
  ctx.globalAlpha = 0.32;
  for (const [x, y, size] of [
    [130, 330, 120],
    [950, 210, 80],
    [965, 820, 110],
    [105, 1010, 76],
    [150, 1590, 130],
    [935, 1480, 90],
  ])
    drawMotif(ctx, { ...sparkle, color: "#FFFFFF" }, x, y, size, 12);
  ctx.globalAlpha = 1;
  const scale = Math.min(900 / print.width, 1440 / print.height);
  const w = print.width * scale;
  const h = print.height * scale;
  ctx.shadowColor = "#10193855";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 18;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(print, (1080 - w) / 2, 930 - h / 2, w, h);
  return canvas;
}

export function paint(
  ctx: Context,
  base: HTMLCanvasElement,
  stickers: StickerItem[],
  images: Map<string, HTMLImageElement>,
) {
  ctx.drawImage(base, 0, 0);
  const rects = [];
  for (const s of stickers) {
    const x = s.x * base.width,
      y = Math.min(s.y * base.width, base.height);
    const img = images.get(s.value);
    ctx.font = '800 66px "Plus Jakarta Sans Variable", sans-serif';
    const w =
      s.type === "png"
        ? 260
        : Math.min(1040, ctx.measureText(s.value).width + 68);
    const h = s.type === "png" ? 260 : 118;
    const scale = Math.min(s.scale, base.width / w);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((s.rotation * Math.PI) / 180);
    ctx.scale(scale, scale);
    if (s.type === "png" && img) {
      const ratio = w / Math.max(img.naturalWidth, img.naturalHeight);
      const iw = img.naturalWidth * ratio,
        ih = img.naturalHeight * ratio;
      ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    } else if (s.type === "text") {
      ctx.fillStyle = "white";
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = s.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.value, 0, 0, w - 40);
    }
    ctx.restore();
    rects.push({
      width: (w * scale) / base.width,
      height: (h * scale) / base.height,
      top: y / base.height,
    });
  }
  return rects;
}
