"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { StickerItem } from "./PhotoEditor";
import { FILTERS, FilterExtra } from "@/lib/filters";
import { FRAMES } from "@/lib/frames";

interface ExportButtonProps {
  layoutId: string;
  capturedPhotos: string[];
  activeFilter: string;
  stickers: StickerItem[];
  frameColor: string;
}

// SVG Path definitions for our Solar Icons
const ICON_PATHS: Record<string, string> = {
  "solar:heart-bold": "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
  "solar:star-bold": "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  "solar:stars-bold": "M9 2L7.19 6.63 2 7.24l5.46 4.73L5.82 19 9 15.27 12.18 19 11 11.97 16.46 7.24l-5.19-.61z M17 6l-1 2.5L13.5 9l2.5 1 1 2.5 1-2.5 2.5-1-2.5-1z",
  "solar:emoji-funny-square-bold": "M3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2zm6.5 4.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm5 0c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5z M8.5 15h7c-.5 1.5-2 2.5-3.5 2.5s-3-1-3.5-2.5z",
  "solar:smile-circle-bold": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-3.5 7.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm7 0c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm-7 5.5h7c-.5 1.5-2 2.5-3.5 2.5s-3-1-3.5-2.5z",
  "solar:crown-bold": "M5 16h14a1 1 0 001-.89l1.64-8.2a.5.5 0 00-.78-.49L16.2 9.3 12.5 4.2a.5.5 0 00-.8 0L8 9.3 3.3 6.42a.5.5 0 00-.78.49l1.64 8.2A1 1 0 005 16zm-1 2h16v2H4z",
  "solar:cup-first-bold": "M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v3c0 2.2 1.8 4 4 4h2.1c.8 1.8 2.4 3.1 4.4 3.4v2.6H9v2h6v-2h-4.5v-2.6c2-.3 3.6-1.6 4.4-3.4H17c2.2 0 4-1.8 4-4V7c0-1.1-.9-2-2-2zM5 10V7h2v3c0 .55-.45 1-1 1s-1-.45-1-1zm14 0c0 .55-.45 1-1 1s-1-.45-1-1V7h2v3z",
  "solar:sun-bold": "M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0-5c.55 0 1 .45 1 1v2c0 .55-.45 1-1 1s-1-.45-1-1V3c0-.55.45-1 1-1zm0 16c.55 0 1 .45 1 1v2c0 .55-.45 1-1 1s-1-.45-1-1v-2c0-.55.45-1 1-1zm8.5-8c0 .55-.45 1-1 1h-2c-.55 0-1-.45-1-1s.45-1 1-1h2c.55 0 1 .45 1 1zm-16 0c0 .55-.45 1-1 1H3c-.55 0-1-.45-1-1s.45-1 1-1h2c.55 0 1 .45 1 1zm13.1-6.1c.39.39.39 1.02 0 1.41l-1.41 1.41c-.39.39-1.02.39-1.41 0s-.39-1.02 0-1.41l1.41-1.41c.39-.39 1.02-.39 1.41 0zm-10.8 10.8c.39.39.39 1.02 0 1.41l-1.41 1.41c-.39.39-1.02.39-1.41 0s-.39-1.02 0-1.41l1.41-1.41c.39-.39 1.02-.39 1.41 0zm10.8 0c.39-.39 1.02-.39 1.41 0l1.41 1.41c.39.39.39 1.02 0 1.41s-1.02.39-1.41 0l-1.41-1.41c-.39-.39-.39-1.02 0-1.41zm-10.8-10.8c.39-.39 1.02-.39 1.41 0l1.41 1.41c.39.39.39 1.02 0 1.41s-1.02.39-1.41 0l-1.41-1.41c-.39-.39-.39-1.02 0-1.41z",
  "solar:moon-bold": "M12.3 22c5.25 0 9.5-4.25 9.5-9.5 0-2.82-1.23-5.36-3.18-7.11a.5.5 0 00-.78.53c.6 2.37.07 4.96-1.5 6.78-1.82 2.1-4.7 2.94-7.31 2.21a.5.5 0 00-.59.6c1.03 3.86 4.54 6.5 8.86 6.5z",
  "solar:paw-bold": "M12 14c-1.66 0-3 1.34-3 3 0 2 2 3.5 3 4.5 1-1 3-2.5 3-4.5 0-1.66-1.34-3-3-3zm-4.5-3c.83 0 1.5-.67 1.5-1.5S8.33 8 7.5 8 6 8.67 6 9.5s.67 1.5 1.5 1.5zm9 0c.83 0 1.5-.67 1.5-1.5S17.33 8 16.5 8s-1.5.67-1.5 1.5.67 1.5 1.5 1.5zM4.5 15c.83 0 1.5-.67 1.5-1.5S5.33 12 4.5 12 3 12.67 3 13.5s.67 1.5 1.5 1.5zm15 0c.83 0 1.5-.67 1.5-1.5S20.33 12 19.5 12s-1.5.67-1.5 1.5.67 1.5 1.5 1.5z",
  "solar:balloon-bold": "M12 2C8.13 2 5 5.13 5 9c0 3.31 2.69 6 6 6v3.27c-.84.22-1.5.88-1.73 1.73H8v2h1.27c.22.84.88 1.5 1.73 1.73V26h2v-2.27c.84-.22 1.5-.88 1.73-1.73H16v-2h-1.27c-.22-.84-.88-1.5-1.73-1.73V15c3.31 0 6-2.69 6-6 0-3.87-3.13-7-7-7zm-3 7c0-1.66 1.34-3 3-3s3 1.34 3 3H9z",
  "solar:ribbon-bold": "M17 3H7C5.9 3 5 3.9 5 5v16l7-3 7 3V5c0-1.1-.9-2-2-2zm-1 12H8v-2h8v2zm0-4H8V9h8v2z",
  "solar:ufo-bold": "M12 2C7.03 2 3 5.03 3 8c0 1.3.8 2.5 2.24 3.4.65.41 1.43.6 2.2.6h9.12c.77 0 1.55-.19 2.2-.6 1.44-.9 2.24-2.1 2.24-3.4 0-2.97-4.03-6-9-6zm6.85 9.3c.7.4 1.15.9 1.15 1.5 0 .8-.8 1.5-2.2 2-1.4.5-3.3.7-5.8.7s-4.4-.2-5.8-.7c-1.4-.5-2.2-1.2-2.2-2 0-.6.45-1.1 1.15-1.5A9.85 9.85 0 0012 11c1.86 0 3.59-.44 4.85-1.7z",
  "solar:star-rainbow-bold": "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
};

export default function ExportButton({
  layoutId,
  capturedPhotos,
  activeFilter,
  stickers,
  frameColor,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const drawGrain = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, opacity = 28) => {
    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = 150;
    grainCanvas.height = 150;
    const grainCtx = grainCanvas.getContext("2d");
    if (!grainCtx) return;
    const imgData = grainCtx.createImageData(150, 150);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const val = Math.floor(Math.random() * 255);
      data[i] = val; data[i + 1] = val; data[i + 2] = val; data[i + 3] = opacity;
    }
    grainCtx.putImageData(imgData, 0, 0);
    const pattern = ctx.createPattern(grainCanvas, "repeat");
    if (pattern) {
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.fillStyle = pattern;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }
  };

  const drawScanlines = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, gap = 4, opacity = 0.15) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = `rgba(0,0,0,${opacity})`;
    for (let ly = y; ly < y + h; ly += gap) {
      ctx.fillRect(x, ly, w, 1);
    }
    ctx.restore();
  };

  const drawVHSLines = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    // Horizontal distortion lines
    for (let i = 0; i < 6; i++) {
      const ly = y + Math.random() * h;
      const lh = Math.random() * 4 + 1;
      const shift = (Math.random() - 0.5) * 30;
      ctx.drawImage(ctx.canvas, x + shift, ly, w, lh, x + shift, ly, w, lh);
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
      ctx.fillRect(x, ly, w, lh);
    }
    // Red/blue channel fringe
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "rgba(255,0,0,0.04)";
    ctx.fillRect(x - 6, y, w, h);
    ctx.fillStyle = "rgba(0,0,255,0.04)";
    ctx.fillRect(x + 6, y, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  };

  const drawGlitch = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    // RGB channel separation
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "rgba(255,0,0,0.08)";
    ctx.fillRect(x - 10, y, w, h);
    ctx.fillStyle = "rgba(0,255,255,0.08)";
    ctx.fillRect(x + 10, y, w, h);
    ctx.globalCompositeOperation = "source-over";
    // Random corrupt lines
    for (let i = 0; i < 5; i++) {
      const ly = y + Math.floor(Math.random() * h);
      const lh = Math.floor(Math.random() * 5) + 1;
      const shift = (Math.floor(Math.random() * 40) - 20);
      try {
        const iData = ctx.getImageData(x, ly, w, lh);
        ctx.putImageData(iData, x + shift, ly);
      } catch (_) { /* ignore cross-origin */ }
    }
    ctx.restore();
  };

  const drawThermal = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    // Apply a thermal gradient overlay (dark blue → red → white heat map)
    const grad = ctx.createLinearGradient(x, y + h, x, y);
    grad.addColorStop(0, "rgba(0,0,80,0.55)");
    grad.addColorStop(0.35, "rgba(180,0,0,0.35)");
    grad.addColorStop(0.65, "rgba(255,120,0,0.3)");
    grad.addColorStop(1, "rgba(255,255,220,0.35)");
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  };

  const drawHeartsOverlay = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    // Soft pink vignette
    const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.2, x + w / 2, y + h / 2, w * 0.9);
    grad.addColorStop(0, "rgba(255,182,193,0)");
    grad.addColorStop(1, "rgba(255,100,140,0.25)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  };

  const drawFlashOverlay = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    // Soft white center brightness flare
    const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w * 0.7);
    grad.addColorStop(0, "rgba(255,255,255,0.2)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Calculate Canvas Size
      let canvasWidth = 1200;
      let canvasHeight = 1200;
      
      const isClassic = layoutId === "classic";
      const isTrio = layoutId === "trio";
      const isGrid = layoutId === "grid";
      const isPolaroid = layoutId === "polaroid";

      let previewWidth = 300; // default editor size mappings for scaling calculations
      if (isClassic || isTrio) previewWidth = 260;
      if (isGrid) previewWidth = 340;

      // Coordinate mappings and size settings
      let drawItems: { x: number; y: number; width: number; height: number; img: string }[] = [];
      let padding = 65;
      let bottomPadding = 220; // brand label space

      if (isClassic) {
        // 4 photos vertically
        const photoWidth = canvasWidth - 2 * padding; // 1070px
        const photoHeight = Math.round(photoWidth * (3 / 4)); // 802px
        const gap = 55;
        
        canvasHeight = padding + 4 * photoHeight + 3 * gap + bottomPadding;

        for (let i = 0; i < 4; i++) {
          drawItems.push({
            x: padding,
            y: padding + i * (photoHeight + gap),
            width: photoWidth,
            height: photoHeight,
            img: capturedPhotos[i] || "",
          });
        }
      } else if (isTrio) {
        // 3 photos vertically
        const photoWidth = canvasWidth - 2 * padding;
        const photoHeight = Math.round(photoWidth * (3 / 4));
        const gap = 55;
        
        canvasHeight = padding + 3 * photoHeight + 2 * gap + bottomPadding;

        for (let i = 0; i < 3; i++) {
          drawItems.push({
            x: padding,
            y: padding + i * (photoHeight + gap),
            width: photoWidth,
            height: photoHeight,
            img: capturedPhotos[i] || "",
          });
        }
      } else if (isGrid) {
        // 2x2 grid
        const gap = 50;
        const photoWidth = Math.round((canvasWidth - 2 * padding - gap) / 2); // 510px
        const photoHeight = Math.round(photoWidth * (3 / 4)); // 382px
        
        canvasHeight = padding + 2 * photoHeight + gap + padding; // no footer text for grid to keep square ratio aesthetics

        drawItems = [
          { x: padding, y: padding, width: photoWidth, height: photoHeight, img: capturedPhotos[0] },
          { x: padding + photoWidth + gap, y: padding, width: photoWidth, height: photoHeight, img: capturedPhotos[1] },
          { x: padding, y: padding + photoHeight + gap, width: photoWidth, height: photoHeight, img: capturedPhotos[2] },
          { x: padding + photoWidth + gap, y: padding + photoHeight + gap, width: photoWidth, height: photoHeight, img: capturedPhotos[3] },
        ];
      } else if (isPolaroid) {
        // 1 photo polaroid style
        const photoWidth = canvasWidth - 2 * padding;
        const photoHeight = Math.round(photoWidth * (3 / 4));
        bottomPadding = 360; // larger space for handwriting look

        canvasHeight = padding + photoHeight + bottomPadding;
        drawItems.push({
          x: padding,
          y: padding,
          width: photoWidth,
          height: photoHeight,
          img: capturedPhotos[0] || "",
        });
      }

      // Create main Canvas
      const canvas = document.createElement("canvas");
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not construct 2D context");

      // 1. Draw Frame Background (Solid / Gradient / Pattern)
      const frameDef = FRAMES.find((f) => f.id === frameColor) || FRAMES[0];

      if (frameDef.type === "solid") {
        ctx.fillStyle = frameDef.value;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      } else if (frameDef.type === "gradient") {
        // Sunset Retro gradient
        const grad = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
        grad.addColorStop(0, "#FF5A5F");
        grad.addColorStop(1, "#FFD23F");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      } else if (frameDef.type === "pattern") {
        if (frameDef.value === "checkerboard") {
          // Checkerboard pink/white pattern
          ctx.fillStyle = "#FFB3C6";
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          ctx.fillStyle = "#FFFDF9";
          const size = 60; // high-res grid size
          for (let y = 0; y < canvasHeight; y += size * 2) {
            for (let x = 0; x < canvasWidth; x += size * 2) {
              ctx.fillRect(x, y, size, size);
              ctx.fillRect(x + size, y + size, size, size);
            }
          }
        } else if (frameDef.value === "polkadot") {
          // Sweet Polka yellow/white pattern
          ctx.fillStyle = "#FFD23F";
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          ctx.fillStyle = "#FFFDF9";
          const polkaSize = 60;
          const radius = 6;
          for (let y = polkaSize / 2; y < canvasHeight; y += polkaSize) {
            for (let x = polkaSize / 2; x < canvasWidth; x += polkaSize) {
              ctx.beginPath();
              ctx.arc(x, y, radius, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (frameDef.value === "hearts") {
          // Pink background with soft red dots pattern
          ctx.fillStyle = "#FFF0F5";
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          ctx.fillStyle = "#FF85A1";
          const hSize = 80;
          const hRadius = 5;
          for (let y = 0; y < canvasHeight; y += hSize) {
            for (let x = 0; x < canvasWidth; x += hSize) {
              ctx.beginPath();
              ctx.arc(x, y, hRadius, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(x + hSize / 2, y + hSize / 2, hRadius, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // 2. Draw Photos & Filters
      // To apply canvas filters, we must use Image elements
      const loadImg = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = (e) => reject(e);
          img.src = src;
        });
      };

      const filterDef = FILTERS.find((f) => f.id === activeFilter);

      for (const item of drawItems) {
        if (!item.img) continue;
        const img = await loadImg(item.img);

        ctx.save();
        
        // Apply filter from shared FILTERS config
        if (filterDef && filterDef.canvasFilter && filterDef.canvasFilter !== "none") {
          ctx.filter = filterDef.canvasFilter;
        }

        // Draw photo image
        ctx.drawImage(img, item.x, item.y, item.width, item.height);
        
        // Draw black border around each photo container
        ctx.filter = "none";
        ctx.strokeStyle = "#2D2A26";
        ctx.lineWidth = 10;
        ctx.strokeRect(item.x, item.y, item.width, item.height);

        ctx.restore();

        // Apply extra post-processing effects
        const extras: FilterExtra[] = filterDef?.extras ?? [];
        if (extras.includes("grain")) {
          drawGrain(ctx, item.x, item.y, item.width, item.height);
        }
        if (extras.includes("vhs-lines")) {
          drawVHSLines(ctx, item.x, item.y, item.width, item.height);
        }
        if (extras.includes("cctv-scanlines")) {
          drawScanlines(ctx, item.x, item.y, item.width, item.height);
        }
        if (extras.includes("glitch")) {
          drawGlitch(ctx, item.x, item.y, item.width, item.height);
        }
        if (extras.includes("thermal")) {
          drawThermal(ctx, item.x, item.y, item.width, item.height);
        }
        if (extras.includes("hearts-overlay")) {
          drawHeartsOverlay(ctx, item.x, item.y, item.width, item.height);
        }
        if (extras.includes("flash-overlay")) {
          drawFlashOverlay(ctx, item.x, item.y, item.width, item.height);
        }
      }

      // 3. Draw Outer Border for frame
      ctx.strokeStyle = "#2D2A26";
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, canvasWidth - 14, canvasHeight - 14);

      // Resolve CSS font-family name dynamically for Fredoka
      let resolvedFont = "Fredoka, sans-serif";
      if (typeof window !== "undefined") {
        const docFont = getComputedStyle(document.documentElement).getPropertyValue("--font-fredoka");
        if (docFont) resolvedFont = `${docFont}, sans-serif`;
      }

      // 4. Draw Footer Brand Text (Classic, Trio, Polaroid)
      if (isClassic || isTrio || isPolaroid) {
        const textCol = frameDef.textClass === "text-white" ? "#FFFFFF" : "#2D2A26";
        ctx.fillStyle = textCol;
        ctx.font = `bold 42px ${resolvedFont}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        const labelY = canvasHeight - (isPolaroid ? 180 : 110);
        ctx.fillText("NEXTBOOTH", canvasWidth / 2, labelY);

        // Draw star details
        ctx.font = `bold 36px ${resolvedFont}`;
        ctx.fillStyle = "#FF5A5F";
        ctx.fillText("★", canvasWidth / 2 - 160, labelY);
        ctx.fillStyle = "#FFD23F";
        ctx.fillText("★", canvasWidth / 2 + 160, labelY);
      }

      // 5. Draw Stickers
      const scaleFactor = canvasWidth / previewWidth;

      // Collect PNG stickers that need async image loading
      const pngStickerPromises = stickers
        .filter((s) => s.type === "png")
        .map((s) => {
          return new Promise<{ sticker: typeof s; img: HTMLImageElement }>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve({ sticker: s, img });
            img.onerror = reject;
            img.src = s.value;
          });
        });

      // Draw non-PNG stickers first (sync)
      for (const sticker of stickers) {
        if (sticker.type === "png") continue; // handled below

        const stickerX = (sticker.x / 100) * canvasWidth;
        const stickerY = (sticker.y / 100) * canvasHeight;
        const stickerScale = sticker.scale * scaleFactor;

        ctx.save();
        ctx.translate(stickerX, stickerY);
        ctx.scale(stickerScale, stickerScale);

        if (sticker.type === "icon") {
          const pathString = ICON_PATHS[sticker.value];
          if (pathString) {
            const p = new Path2D(pathString);
            ctx.shadowColor = "rgba(0,0,0,0.15)";
            ctx.shadowBlur = 4;
            ctx.shadowOffsetY = 4;
            ctx.scale(1.5, 1.5);
            ctx.translate(-12, -12);
            ctx.fillStyle = sticker.color;
            ctx.fill(p);
          }
        } else {
          // Text sticker
          ctx.font = `bold 18px ${resolvedFont}`;
          ctx.textBaseline = "middle";
          ctx.textAlign = "center";
          const text = sticker.value;
          const textWidth = ctx.measureText(text).width;
          const rectWidth = textWidth + 24;
          const rectHeight = 36;
          ctx.fillStyle = "#2D2A26";
          ctx.fillRect(-rectWidth / 2 + 4, -rectHeight / 2 + 4, rectWidth, rectHeight);
          ctx.fillStyle = "#FFFFFF";
          ctx.strokeStyle = "#2D2A26";
          ctx.lineWidth = 2.5;
          ctx.fillRect(-rectWidth / 2, -rectHeight / 2, rectWidth, rectHeight);
          ctx.strokeRect(-rectWidth / 2, -rectHeight / 2, rectWidth, rectHeight);
          ctx.fillStyle = sticker.color;
          ctx.fillText(text, 0, 0);
        }

        ctx.restore();
      }

      // Draw PNG stickers (async, preserving z-order by loading all first)
      const loadedPngs = await Promise.allSettled(pngStickerPromises);
      // Re-iterate stickers in original order to maintain layering
      for (const sticker of stickers) {
        if (sticker.type !== "png") continue;
        const found = loadedPngs.find(
          (r) => r.status === "fulfilled" && r.value.sticker.id === sticker.id
        );
        if (!found || found.status !== "fulfilled") continue;
        const { img } = found.value;
        
        const stickerX = (sticker.x / 100) * canvasWidth;
        const stickerY = (sticker.y / 100) * canvasHeight;
        const stickerScale = sticker.scale * scaleFactor;
        // PNG display size: 64px (w-16) at scale=1
        const baseSize = 64;
        const drawSize = baseSize * stickerScale;

        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.2)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(img, stickerX - drawSize / 2, stickerY - drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }

      // 6. Download Trigger
      const link = document.createElement("a");
      link.download = `nextbooth-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      console.error("Gagal mendownload hasil foto:", error);
      alert("Terjadi kesalahan saat memproses gambar. Silakan coba kembali.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className="w-full py-4 bg-[#FF5A5F] text-white border-3 border-[#2D2A26] rounded-xl font-bold shadow-[4px_4px_0px_0px_#2D2A26] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#2D2A26] transition-all flex items-center justify-center gap-2 cursor-pointer text-lg"
    >
      {isExporting ? (
        <>
          <Icon icon="solar:spinner-bold" className="text-2xl animate-spin" />
          <span>Membuat Strip HD...</span>
        </>
      ) : (
        <>
          <Icon icon="solar:download-square-bold" className="text-2xl" />
          <span>Download Tanpa Watermark</span>
        </>
      )}
    </button>
  );
}
