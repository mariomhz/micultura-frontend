type Rgb = [number, number, number];

interface Palette {
  /** Solid colour for small marks; readable under white text. */
  solid: string;
  /** Dark, middle and light tones of the generated artwork, 0 to 1. */
  field: [Rgb, Rgb, Rgb];
}

const PALETTES: Record<string, Palette> = {
  "Música": { solid: "#b8321c", field: [[0.03, 0.05, 0.2], [0.86, 0.16, 0.09], [0.96, 0.55, 0.72]] },
  "Teatro": { solid: "#7a1230", field: [[0.1, 0.01, 0.03], [0.66, 0.05, 0.12], [0.98, 0.5, 0.2]] },
  "Cine": { solid: "#1d3f9e", field: [[0.01, 0.02, 0.05], [0.05, 0.2, 0.62], [0.62, 0.78, 0.95]] },
  "Arte": { solid: "#a3327a", field: [[0.32, 0.04, 0.3], [0.93, 0.36, 0.55], [0.98, 0.82, 0.62]] },
  "Deporte": { solid: "#0b6480", field: [[0.01, 0.12, 0.2], [0.02, 0.46, 0.6], [0.95, 0.85, 0.55]] },
  "Festival": { solid: "#9a4c06", field: [[0.2, 0.05, 0.02], [0.9, 0.42, 0.05], [0.99, 0.82, 0.4]] },
  "Gastronomía": { solid: "#0b6b4d", field: [[0.02, 0.12, 0.08], [0.1, 0.45, 0.28], [0.9, 0.85, 0.5]] },
};

const DEFAULT: Palette = {
  solid: "#444444",
  field: [[0.05, 0.05, 0.07], [0.3, 0.32, 0.4], [0.8, 0.8, 0.85]],
};

export const WIND_FIELD: Palette["field"] = [[0.02, 0.04, 0.13], [0.8, 0.2, 0.07], [0.98, 0.66, 0.52]];

export function paletteOf(category?: string): Palette {
  return (category && PALETTES[category]) || DEFAULT;
}

/** Plain gradient shown until the artwork is drawn, or if WebGL is missing. */
export function cssField(field: Palette["field"]): string {
  const stops = field.map((c) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`);
  return `linear-gradient(155deg, ${stops[0]}, ${stops[1]} 75%, ${stops[2]})`;
}
