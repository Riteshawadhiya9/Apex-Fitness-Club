// ─────────────────────────────────────────────────────────────────────────────
// Apex Fitness Club — API Client
// All requests include credentials (httpOnly cookie auth).
// ─────────────────────────────────────────────────────────────────────────────

export const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000") + "/api";

// ─── Typed API Error ──────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly data?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ─── Core Fetch Wrapper ───────────────────────────────────────────────────────

export async function apiFetch<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;

  const res = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string>),
    },
    ...init,
  });

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data as { message?: string })?.message ??
      `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message, data);
  }

  return data as T;
}

// ─── Convenience Helpers ──────────────────────────────────────────────────────

export const apiGet = <T = unknown>(path: string, init?: RequestInit) =>
  apiFetch<T>(path, { method: "GET", ...init });

export const apiPost = <T = unknown>(
  path: string,
  body?: unknown,
  init?: RequestInit
) =>
  apiFetch<T>(path, {
    method: "POST",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...init,
  });

export const apiPatch = <T = unknown>(
  path: string,
  body?: unknown,
  init?: RequestInit
) =>
  apiFetch<T>(path, {
    method: "PATCH",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...init,
  });
