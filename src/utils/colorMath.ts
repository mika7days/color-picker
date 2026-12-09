export const RAINBOW_COLORS = [
  "#FF3B30",
  "#FF9500",
  "#FFCC00",
  "#34C759",
  "#00C7BE",
  "#007AFF",
  "#AF52DE",
  "#FF2D55",
  "#FF3B30",
] as const;

export const DEFAULT_SATURATION = 88;
export const MIN_LIGHTNESS = 15;
export const LIGHTNESS_RANGE = 67;

export const HUE_SPECTRUM_COLORS = [
  "#F00F0F",
  "#F0F00F",
  "#0FF00F",
  "#0FF0F0",
  "#0F0FF0",
  "#F00FF0",
  "#F00F0F",
] as const;

export const TONE_OVERLAY_COLORS = [
  "rgba(0,0,0,0.72)",
  "rgba(0,0,0,0)",
  "rgba(255,255,255,0.68)",
] as const;

export const TONE_OVERLAY_LOCATIONS = [0, 0.5, 1] as const;

const HEX_CHARS = "0123456789ABCDEF";

export function progressToHueWorklet(progress: number): number {
  "worklet";
  return Math.round(Math.max(0, Math.min(1, progress)) * 359);
}

export function progressToLightnessWorklet(progress: number): number {
  "worklet";
  return Math.round(
    MIN_LIGHTNESS + Math.max(0, Math.min(1, progress)) * LIGHTNESS_RANGE
  );
}

export function lightnessToProgress(lightness: number): number {
  return Math.max(0, Math.min(1, (lightness - MIN_LIGHTNESS) / LIGHTNESS_RANGE));
}

export function hslToHexWorklet(h: number, s: number, l: number): string {
  "worklet";
  const hue = ((h % 360) + 360) % 360;
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = c;
  } else if (hue < 180) {
    g = c;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = c;
  } else if (hue < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const rByte = Math.max(0, Math.min(255, Math.round((r + m) * 255)));
  const gByte = Math.max(0, Math.min(255, Math.round((g + m) * 255)));
  const bByte = Math.max(0, Math.min(255, Math.round((b + m) * 255)));

  return (
    "#" +
    HEX_CHARS[(rByte >> 4) & 15] +
    HEX_CHARS[rByte & 15] +
    HEX_CHARS[(gByte >> 4) & 15] +
    HEX_CHARS[gByte & 15] +
    HEX_CHARS[(bByte >> 4) & 15] +
    HEX_CHARS[bByte & 15]
  );
}

export function hslToHex(h: number, s: number, l: number): string {
  return hslToHexWorklet(h, s, l);
}

export function hexToHsl(hex?: string): { h: number; s: number; l: number } {
  if (!hex || !/^#([0-9A-Fa-f]{6})$/.test(hex)) {
    return { h: 270, s: 88, l: 55 };
  }
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}