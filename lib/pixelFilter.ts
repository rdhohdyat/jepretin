// Safari ships with ctx.filter disabled, so canvas filters are computed per pixel.
// The matrices follow the CSS Filter Effects spec to match style={{ filter }}.

type Matrix = number[]; // Three rows of r, g, b, offset

function luminance(r: number[], g: number[], b: number[]): Matrix {
  return [...r, 0, ...g, 0, ...b, 0];
}

function toMatrix(name: string, amount: number): Matrix {
  const a = amount;
  switch (name) {
    case "brightness":
      return [a, 0, 0, 0, 0, a, 0, 0, 0, 0, a, 0];
    case "contrast": {
      const o = 127.5 * (1 - a);
      return [a, 0, 0, o, 0, a, 0, o, 0, 0, a, o];
    }
    case "grayscale":
    case "saturate": {
      const s = name === "grayscale" ? 1 - Math.min(1, a) : a;
      return luminance(
        [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
        [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
        [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s],
      );
    }
    case "sepia": {
      const k = 1 - Math.min(1, a);
      return luminance(
        [0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k],
        [0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k],
        [0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k],
      );
    }
    case "hue-rotate": {
      const c = Math.cos((a * Math.PI) / 180);
      const s = Math.sin((a * Math.PI) / 180);
      return luminance(
        [
          0.213 + c * 0.787 - s * 0.213,
          0.715 - c * 0.715 - s * 0.715,
          0.072 - c * 0.072 + s * 0.928,
        ],
        [
          0.213 - c * 0.213 + s * 0.143,
          0.715 + c * 0.285 + s * 0.14,
          0.072 - c * 0.072 - s * 0.283,
        ],
        [
          0.213 - c * 0.213 - s * 0.787,
          0.715 - c * 0.715 + s * 0.715,
          0.072 + c * 0.928 + s * 0.072,
        ],
      );
    }
    default:
      throw new Error("Filter tidak didukung: " + name);
  }
}

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

export function filterPixels(data: Uint8ClampedArray, filter: string) {
  const steps = [...filter.matchAll(/([\w-]+)\((-?[\d.]+)(%|deg)?\)/g)].map(
    ([, name, value, unit]) =>
      toMatrix(name, unit === "%" ? Number(value) / 100 : Number(value)),
  );
  if (!steps.length) return;
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    // Browsers clamp after every function, so the steps cannot be merged.
    for (const m of steps) {
      const nr = m[0] * r + m[1] * g + m[2] * b + m[3];
      const ng = m[4] * r + m[5] * g + m[6] * b + m[7];
      const nb = m[8] * r + m[9] * g + m[10] * b + m[11];
      r = clamp(nr);
      g = clamp(ng);
      b = clamp(nb);
    }
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
}
