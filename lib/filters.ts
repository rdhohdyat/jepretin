// Shared filter definitions used by both PhotoEditor (CSS preview) and ExportButton (Canvas export)
// canvasFilter is a CSS filter string: used as-is in style={{ filter }}, computed by pixelFilter.ts for canvas

export type FilterExtra = "grain" | "vhs-lines" | "cctv-scanlines" | "glitch" | "thermal" | "hearts-overlay" | "flash-overlay";

export interface FilterDef {
  id: string;
  name: string;
  emoji: string;
  // CSS filter string for the live preview and canvas. Functions must be supported by pixelFilter.ts
  canvasFilter: string;
  // Extra canvas post-processing needed (beyond canvasFilter)
  extras?: FilterExtra[];
}

export const FILTERS: FilterDef[] = [
  {
    id: "normal",
    name: "Original",
    emoji: "🎞",
    canvasFilter: "none",
  },
  {
    id: "darkroom",
    name: "Dark Room",
    emoji: "🖤",
    canvasFilter: "brightness(75%) contrast(125%) saturate(50%)",
  },
  {
    id: "retro",
    name: "Retro",
    emoji: "📼",
    canvasFilter: "sepia(50%) contrast(90%) brightness(90%) saturate(75%)",
  },
  {
    id: "film",
    name: "Film",
    emoji: "🎬",
    canvasFilter: "sepia(20%) contrast(95%) brightness(105%) saturate(105%)",
    extras: ["grain"],
  },
  {
    id: "flash",
    name: "Flash",
    emoji: "⚡",
    canvasFilter: "brightness(130%) contrast(105%) saturate(110%)",
  },
  {
    id: "sunkissed",
    name: "Sun Kissed",
    emoji: "☀️",
    canvasFilter: "brightness(112%) saturate(130%) contrast(105%) sepia(12%)",
  },
  {
    id: "autumn",
    name: "Autumn",
    emoji: "🍂",
    canvasFilter: "sepia(40%) saturate(150%) hue-rotate(-15deg) contrast(95%) brightness(95%)",
  },
  {
    id: "noir",
    name: "Noir",
    emoji: "🎭",
    canvasFilter: "grayscale(100%) contrast(125%) brightness(90%)",
  },
  {
    id: "lomo",
    name: "Lomo",
    emoji: "🌈",
    canvasFilter: "contrast(130%) saturate(140%) brightness(90%)",
    extras: ["grain"],
  },
  {
    id: "y2kchrome",
    name: "Y2K Chrome",
    emoji: "💿",
    canvasFilter: "contrast(115%) saturate(60%) brightness(110%) hue-rotate(190deg)",
  },
  {
    id: "softmatte",
    name: "Soft Matte",
    emoji: "🌸",
    canvasFilter: "contrast(85%) saturate(75%) brightness(112%)",
  },
  {
    id: "goldenhour",
    name: "Golden Hour",
    emoji: "🌅",
    canvasFilter: "sepia(25%) hue-rotate(-10deg) saturate(125%) contrast(105%)",
  },
  {
    id: "cctv",
    name: "CCTV",
    emoji: "📹",
    canvasFilter: "grayscale(75%) contrast(110%) brightness(80%) saturate(50%)",
    extras: ["cctv-scanlines"],
  },
  {
    id: "glitch",
    name: "Glitch",
    emoji: "👾",
    canvasFilter: "contrast(120%) saturate(125%) hue-rotate(5deg)",
    extras: ["glitch"],
  },
  {
    id: "thermal",
    name: "Thermal",
    emoji: "🌡️",
    canvasFilter: "grayscale(100%) contrast(120%) brightness(105%)",
    extras: ["thermal"],
  },
  {
    id: "vhs",
    name: "VHS",
    emoji: "📼",
    canvasFilter: "contrast(110%) saturate(130%) brightness(95%) hue-rotate(5deg)",
    extras: ["vhs-lines", "grain"],
  },
  {
    id: "nightvis",
    name: "Night Vis",
    emoji: "🔦",
    canvasFilter: "grayscale(100%) brightness(110%) contrast(115%)",
    extras: ["cctv-scanlines"],
  },
  {
    id: "hearts",
    name: "Hearts",
    emoji: "💕",
    canvasFilter: "saturate(120%) brightness(108%) contrast(95%) hue-rotate(-20deg)",
    extras: ["hearts-overlay"],
  },
];
