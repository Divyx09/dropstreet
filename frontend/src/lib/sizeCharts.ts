import type { ProductCategory } from "./types";

export type GarmentMeasurementRow = {
  size: string;
  chestIn: number;
  lengthIn: number;
  shoulderIn: number;
};

export const SIZE_CHARTS: Record<Exclude<ProductCategory, "Accessories">, GarmentMeasurementRow[]> = {
  Hoodies: [
    { size: "XS", chestIn: 46, lengthIn: 25.5, shoulderIn: 21.5 },
    { size: "S", chestIn: 48, lengthIn: 26.5, shoulderIn: 22.5 },
    { size: "M", chestIn: 50, lengthIn: 27.5, shoulderIn: 23.5 },
    { size: "L", chestIn: 53, lengthIn: 28.5, shoulderIn: 24.5 },
    { size: "XL", chestIn: 56, lengthIn: 29.5, shoulderIn: 25.5 },
  ],
  Tees: [
    { size: "XS", chestIn: 43, lengthIn: 26.5, shoulderIn: 20 },
    { size: "S", chestIn: 45, lengthIn: 27.5, shoulderIn: 21 },
    { size: "M", chestIn: 47, lengthIn: 28.5, shoulderIn: 22 },
    { size: "L", chestIn: 50, lengthIn: 29.5, shoulderIn: 23 },
    { size: "XL", chestIn: 53, lengthIn: 30.5, shoulderIn: 24 },
  ],
  Outerwear: [
    { size: "XS", chestIn: 47, lengthIn: 25, shoulderIn: 20.5 },
    { size: "S", chestIn: 49, lengthIn: 26, shoulderIn: 21.5 },
    { size: "M", chestIn: 51, lengthIn: 27, shoulderIn: 22.5 },
    { size: "L", chestIn: 54, lengthIn: 28, shoulderIn: 23.5 },
    { size: "XL", chestIn: 57, lengthIn: 29, shoulderIn: 24.5 },
  ],
  Bottoms: [
    { size: "XS", chestIn: 28, lengthIn: 39.5, shoulderIn: 10 },
    { size: "S", chestIn: 30, lengthIn: 40.5, shoulderIn: 10.5 },
    { size: "M", chestIn: 32, lengthIn: 41.5, shoulderIn: 11 },
    { size: "L", chestIn: 34, lengthIn: 42.5, shoulderIn: 11.5 },
    { size: "XL", chestIn: 36, lengthIn: 43.5, shoulderIn: 12 },
  ],
};

export function inchesToCm(inches: number): string {
  return (inches * 2.54).toFixed(1);
}

export function recommendStreetwearSize(
  heightCm: number,
  weightKg: number,
  fitPreference: "regular" | "boxy" | "oversized"
): string {
  const score = (heightCm - 155) * 0.45 + (weightKg - 50) * 0.75;
  let idx = 0; // XS
  if (score >= 12) idx = 1; // S
  if (score >= 22) idx = 2; // M
  if (score >= 34) idx = 3; // L
  if (score >= 46) idx = 4; // XL

  if (fitPreference === "oversized") idx = Math.min(4, idx + 1);
  if (fitPreference === "regular") idx = Math.max(0, idx - 0);

  return ["XS", "S", "M", "L", "XL"][idx];
}
