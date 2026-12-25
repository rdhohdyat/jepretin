import { FILTERS, type FilterExtra } from "./filters";
import { FRAMES, type FrameDef } from "./frames";
import { filterPixels } from "./pixelFilter";

export interface StickerItem {
  id: string;
  type: "png" | "text";
  value: string;
  color: string;
  scale: number;
  x: number;
  y: number;
}

export function dimensions(layout: string) {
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
  const footer = layout === "polaroid" ? 150 : padding;
  const height = padding + rows * cellH + (rows - 1) * gap + footer;
  return { columns, width, height, cellW, cellH, gap, padding };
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

export async function renderPrint(
  layout: string,
  photos: string[],
  filterId: string,
  frameId: string,
) {
  const { columns, width, height, cellW, cellH, gap, padding } =
    dimensions(layout);
  const frame = FRAMES.find((f) => f.id === frameId) ?? FRAMES[0];
  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const images = await Promise.all(photos.map(loadImage));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  background(ctx, frame, width, height);
  photos.forEach((_, i) => {
    const x = padding + (cellW + gap) * (i % columns);
    const y = padding + (cellH + gap) * Math.floor(i / columns);
    ctx.drawImage(images[i], x, y, cellW, cellH);
    if (filter.canvasFilter !== "none") {
      const pixels = ctx.getImageData(x, y, cellW, cellH);
      filterPixels(pixels.data, filter.canvasFilter);
      ctx.putImageData(pixels, x, y);
    }
    if (filter.extras) effects(ctx, filter.extras, x, y, cellW, cellH);
  });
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
      y = s.y * base.height;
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
    });
  }
  return rects;
}
