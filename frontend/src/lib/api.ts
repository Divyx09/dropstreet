import type { CurrencyCode } from "./types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const SESSION_STORAGE_KEY = "dropstreet_session_id";
const ADMIN_TOKEN_KEY = "dropstreet_admin_token";

export function getStoredSessionId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SESSION_STORAGE_KEY);
}

export function setStoredSessionId(sessionId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

interface RequestOptions extends RequestInit {
  useAdminAuth?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { useAdminAuth, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!reqHeaders.has("Content-Type") && rest.body) {
    reqHeaders.set("Content-Type", "application/json");
  }

  const sessionId = getStoredSessionId();
  if (sessionId) {
    reqHeaders.set("x-session-id", sessionId);
  }

  if (useAdminAuth) {
    const token = getAdminToken();
    if (token) {
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: reqHeaders,
    cache: "no-store",
  });

  const returnedSession = response.headers.get("x-session-id");
  if (returnedSession) {
    setStoredSessionId(returnedSession);
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errPayload = data as { error?: { code?: string; message?: string } } | null;
    throw new ApiError(
      response.status,
      errPayload?.error?.code || "REQUEST_FAILED",
      errPayload?.error?.message || `Request failed with status ${response.status}`
    );
  }

  return data as T;
}

export function formatCurrencyPrice(
  amountInr: number,
  currency: CurrencyCode,
  usdRate = 1 / 84
): string {
  if (currency === "USD") {
    const usd = Math.round(amountInr * usdRate);
    return `$${usd.toLocaleString("en-US")}`;
  }
  return `₹${Math.round(amountInr).toLocaleString("en-IN")}`;
}
