// Filled shapes on a 24 x 24 grid, shared by the canvas and the frame swatches.
const SHAPES = {
  heart: "M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13Z",
  star: "M12 2l3 7 7 .6-5.3 4.7 1.6 7.2-6.3-3.9-6.3 3.9 1.6-7.2L2 9.6 9 9Z",
  sparkle: "M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z",
  balloon: "M12 1a7 8 0 0 1 2 15.7L15.5 20h-7l1.5-3.3A7 8 0 0 1 12 1Z",
  cap: "M12 4 23.5 9.5 12 15 .5 9.5ZM5.5 13v4.5c3.5 3 9.5 3 13 0V13L12 16.2ZM21 11.5h1.5V18H21Z",
  moon: "M15 2.5a10 10 0 1 0 6.5 14A8.5 8.5 0 0 1 15 2.5Z",
  ketupat:
    "M12 1 23 12 12 23 1 12ZM12 5.5 8.8 8.7 12 12 15.2 8.7ZM12 12 8.8 15.3 12 18.5 15.2 15.3Z",
  flower:
    "M8 6a4 4 0 1 1 8 0 4 4 0 1 1-1 6.5A4 4 0 1 1 12 17a4 4 0 1 1-3-4.5A4 4 0 1 1 8 6Z",
};

export type Motif = { path: string; color: string };

export interface FrameDef {
  id: string;
  name: string;
  type: "solid" | "gradient" | "pattern" | "theme";
  value: string; // Background color hex, linear-gradient string, or pattern name
  // CSS styles applied to the preview container style attribute
  previewStyle: React.CSSProperties;
  motifs?: Motif[];
  // Caption color, for frames too dark for the default ink
  ink?: string;
  // Example caption shown in the empty input
  greeting?: string;
}

function theme(
  id: string,
  name: string,
  color: string,
  greeting: string,
  shapes: [keyof typeof SHAPES, string][],
  ink?: string,
): FrameDef {
  const motifs = shapes.map(([shape, fill]) => ({
    path: SHAPES[shape],
    color: fill,
  }));
  const tile =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    [0, 1, 2, 3]
      .map((i) => {
        const m = motifs[(i + (i >> 1)) % motifs.length];
        const at = (i % 2) * 32 + 5 + " " + ((i >> 1) * 32 + 5);
        return `<path transform="translate(${at}) scale(.92)" fill="${m.color}" d="${m.path}"/>`;
      })
      .join("") +
    "</svg>";
  return {
    id,
    name,
    type: "theme",
    value: color,
    motifs,
    greeting,
    ink,
    previewStyle: {
      backgroundColor: color,
      backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(tile)}")`,
      backgroundSize: "44px 44px",
    },
  };
}

export const FRAMES: FrameDef[] = [
  {
    id: "classic-white",
    name: "Classic White",
    type: "solid",
    value: "#FFFFFF",
    previewStyle: { backgroundColor: "#FFFFFF" }
  },
  {
    id: "retro-black",
    name: "Retro Black",
    type: "solid",
    value: "#1A1A1A",
    ink: "#FFFAEE",
    previewStyle: { backgroundColor: "#1A1A1A" }
  },
  {
    id: "soft-yellow",
    name: "Soft Yellow",
    type: "solid",
    value: "#FFD23F",
    previewStyle: { backgroundColor: "#FFD23F" }
  },
  {
    id: "pink-blush",
    name: "Pink Blush",
    type: "solid",
    value: "#FFB3C6",
    previewStyle: { backgroundColor: "#FFB3C6" }
  },
  {
    id: "matcha-green",
    name: "Matcha Green",
    type: "solid",
    value: "#A7C957",
    previewStyle: { backgroundColor: "#A7C957" }
  },
  {
    id: "sunset-retro",
    name: "Sunset Retro",
    type: "gradient",
    value: "linear-gradient(135deg, #FF5A5F, #FFD23F)",
    previewStyle: { background: "linear-gradient(135deg, #FF5A5F, #FFD23F)" }
  },
  {
    id: "checkerboard",
    name: "Checkerboard",
    type: "pattern",
    value: "checkerboard",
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
    previewStyle: {
      backgroundColor: "#FFF0F5",
      backgroundImage: "radial-gradient(#FF85A1 20%, transparent 20%), radial-gradient(#FF85A1 20%, transparent 20%)",
      backgroundSize: "24px 24px",
      backgroundPosition: "0 0, 12px 12px"
    }
  },
  theme("birthday", "Ulang Tahun", "#FFE1EA", "Selamat ulang tahun!", [
    ["balloon", "#F0476F"],
    ["star", "#F2A900"],
    ["balloon", "#3046CE"],
  ]),
  theme(
    "graduation",
    "Wisuda",
    "#172448",
    "Akhirnya wisuda!",
    [
      ["cap", "#FFDA46"],
      ["star", "#FFFAEE"],
    ],
    "#FFFAEE",
  ),
  theme(
    "lebaran",
    "Lebaran",
    "#0F5C4A",
    "Mohon maaf lahir batin",
    [
      ["ketupat", "#BFDC6A"],
      ["moon", "#FFDA46"],
      ["star", "#FFFAEE"],
    ],
    "#FFFAEE",
  ),
  theme(
    "couple",
    "Pasangan",
    "#B81F45",
    "Kita berdua",
    [
      ["heart", "#FFC2D1"],
      ["heart", "#FFFAEE"],
    ],
    "#FFFAEE",
  ),
  theme("bestie", "Bestie", "#D3C3FF", "Bestie selamanya", [
    ["flower", "#FFFAEE"],
    ["sparkle", "#3046CE"],
    ["flower", "#FFDA46"],
  ]),
];
