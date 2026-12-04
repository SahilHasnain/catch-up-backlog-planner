export const palette = {
  bg: "#f5f6fb",
  surface: "#ffffff",
  surfaceSoft: "#f8fafc",
  ink: "#0b1220",
  inkSoft: "#1e293b",
  muted: "#64748b",
  mutedSoft: "#94a3b8",
  line: "#e2e8f0",
  lineSoft: "#eef2f7",
  indigo: "#4f46e5",
  indigoDark: "#4338ca",
  indigoSoft: "#eef2ff",
  indigoLine: "#c7d2fe",
  emerald: "#059669",
  emeraldSoft: "#ecfdf5",
  emeraldLine: "#a7f3d0",
  amber: "#d97706",
  amberSoft: "#fffbeb",
  amberLine: "#fde68a",
  rose: "#e11d48",
  roseSoft: "#fff1f2",
  roseLine: "#fecdd3",
  violet: "#7c3aed",
  violetSoft: "#f5f3ff",
  slateSoft: "#f1f5f9",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const type = {
  hero: 34,
  title: 26,
  h1: 22,
  h2: 17,
  body: 14,
  small: 12,
  tiny: 10,
} as const;

/** Tone keys used by badges and accents. */
export type Tone = "indigo" | "emerald" | "amber" | "rose" | "violet" | "slate";

export const toneStyles: Record<
  Tone,
  { bg: string; border: string; fg: string }
> = {
  indigo: { bg: palette.indigoSoft, border: palette.indigoLine, fg: palette.indigoDark },
  emerald: { bg: palette.emeraldSoft, border: palette.emeraldLine, fg: palette.emerald },
  amber: { bg: palette.amberSoft, border: palette.amberLine, fg: palette.amber },
  rose: { bg: palette.roseSoft, border: palette.roseLine, fg: palette.rose },
  violet: { bg: palette.violetSoft, border: palette.indigoLine, fg: palette.violet },
  slate: { bg: palette.slateSoft, border: palette.line, fg: palette.muted },
};
