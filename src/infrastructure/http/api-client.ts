import { getAccessToken } from "@/infrastructure/http/access-token";
import { ApiError, messageFromErrorBody } from "@/infrastructure/http/api-error";

const CLIENT_PREFIX = "/backend";
const DEFAULT_TIMEOUT_MS = 30_000;

type QueryValue = string | number | boolean | null | undefined;

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH";
  query?: Record<string, QueryValue>;
  body?: unknown;
  auth?: boolean;
  token?: string | null;
  timeoutMs?: number;
};

export function apiBaseUrl(): string {
  if (typeof window === "undefined") {
    return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  }
  return CLIENT_PREFIX;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  const headers = new Headers();
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (options.body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }
  if (options.auth !== false) {
    const token = options.token !== undefined ? options.token : getAccessToken();
    if (token) {
      headers.set("X-USER-TOKEN", token);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}${toQuery(options.query)}`, {
      method,
      headers,
      body: serializeBody(options.body, isFormData),
      signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (isTimeout(error)) {
      throw new ApiError(0, "La requête a expiré.");
    }
    throw new ApiError(0, "Le serveur est injoignable.");
  }

  const text = await response.text();
  const payload = text === "" ? null : tryParseJson(text);

  if (!response.ok) {
    if (payload === undefined) {
      throw new ApiError(response.status, "La réponse du serveur est illisible.");
    }
    const parsed = messageFromErrorBody(payload, response.status);
    throw new ApiError(response.status, parsed.message, parsed.details);
  }

  if (payload === undefined) {
    throw new ApiError(response.status, "La réponse du serveur est illisible.");
  }

  return payload as T;
}

function serializeBody(body: unknown, isFormData: boolean): BodyInit | undefined {
  if (body === undefined) {
    return undefined;
  }
  if (isFormData) {
    return body as FormData;
  }
  return JSON.stringify(body);
}

function tryParseJson(text: string): unknown | undefined {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

function toQuery(query: Record<string, QueryValue> | undefined): string {
  if (!query) {
    return "";
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    params.set(key, String(value));
  }
  const serialized = params.toString();
  return serialized === "" ? "" : `?${serialized}`;
}

function isTimeout(error: unknown): boolean {
  return error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError");
}
