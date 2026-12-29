import type { CurrencyCode } from "./types";

export function formatPrice(amountInr: number, currency: CurrencyCode, usdRate = 1 / 84): string {
  if (currency === "USD") {
    const usd = Math.max(1, Math.round(amountInr * usdRate));
    return `$${usd.toLocaleString("en-US")}`;
  }
  return `₹${Math.round(amountInr).toLocaleString("en-IN")}`;
}

export interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  totalMs: number;
  expired: boolean;
}

export function getCountdownParts(targetIso: string, nowMs: number): CountdownParts {
  const targetMs = Date.parse(targetIso);
  const diff = Math.max(0, targetMs - nowMs);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    totalMs: diff,
    expired: diff <= 0,
  };
}

export function formatDateTimeShort(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
