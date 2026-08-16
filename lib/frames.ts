export interface FrameDef {
  id: string;
  name: string;
  type: "solid" | "gradient" | "pattern";
  value: string; // Background color hex, linear-gradient string, or pattern name
  textClass: string; // Text color class for nextbooth branding at bottom
  // CSS styles applied to the preview container style attribute
  previewStyle: React.CSSProperties;
}

export const FRAMES: FrameDef[] = [
  {
    id: "classic-white",
    name: "Classic White",
    type: "solid",
    value: "#FFFFFF",
    textClass: "text-stone-800",
    previewStyle: { backgroundColor: "#FFFFFF" }
  },
  {
    id: "retro-black",
    name: "Retro Black",
    type: "solid",
    value: "#1A1A1A",
    textClass: "text-white",
    previewStyle: { backgroundColor: "#1A1A1A" }
  },
  {
    id: "soft-yellow",
    name: "Soft Yellow",
    type: "solid",
    value: "#FFD23F",
    textClass: "text-stone-800",
    previewStyle: { backgroundColor: "#FFD23F" }
  },
  {
    id: "pink-blush",
    name: "Pink Blush",
    type: "solid",
    value: "#FFB3C6",
    textClass: "text-stone-800",
    previewStyle: { backgroundColor: "#FFB3C6" }
  },
  {
    id: "matcha-green",
    name: "Matcha Green",
    type: "solid",
    value: "#A7C957",
    textClass: "text-stone-800",
    previewStyle: { backgroundColor: "#A7C957" }
  },
  {
    id: "sunset-retro",
    name: "Sunset Retro",
    type: "gradient",
    value: "linear-gradient(135deg, #FF5A5F, #FFD23F)",
    textClass: "text-white",
    previewStyle: { background: "linear-gradient(135deg, #FF5A5F, #FFD23F)" }
  },
  {
    id: "checkerboard",
    name: "Checkerboard",
    type: "pattern",
    value: "checkerboard",
    textClass: "text-white",
    previewStyle: {
      backgroundColor: "#FFB3C6",
      backgroundImage: "linear-gradient(45deg, #FFFDF9 25%, transparent 25%), linear-gradient(-45deg, #FFFDF9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #FFFDF9 75%), linear-gradient(-45deg, transparent 75%, #FFFDF9 75%)",
      backgroundSize: "24px 24px",
      backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0px"
    }
  },
  {
    id: "polkadot",
    name: "Sweet Polka",
    type: "pattern",
    value: "polkadot",
    textClass: "text-stone-800",
    previewStyle: {
      backgroundColor: "#FFD23F",
      backgroundImage: "radial-gradient(#FFFDF9 20%, transparent 20%)",
      backgroundSize: "18px 18px"
    }
  },
  {
    id: "love-hearts",
    name: "Love Hearts",
    type: "pattern",
    value: "hearts",
    textClass: "text-stone-800",
    previewStyle: {
      backgroundColor: "#FFF0F5",
      backgroundImage: "radial-gradient(#FF85A1 20%, transparent 20%), radial-gradient(#FF85A1 20%, transparent 20%)",
      backgroundSize: "24px 24px",
      backgroundPosition: "0 0, 12px 12px"
    }
  }
];
