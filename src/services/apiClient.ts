const BASE_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export const TOKEN_KEY = "token";
export const SESSION_EXPIRED_EVENT = "auth:session-expired";

export function clearSessionAfterUnauthorized(status: number) {
  if (status !== 401) return;

  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: FieldError[];

  constructor(status: number, message: string, fieldErrors?: FieldError[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem(TOKEN_KEY);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(0, "Não foi possível conectar ao servidor");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    clearSessionAfterUnauthorized(res.status);
    throw new ApiError(res.status, body.message ?? "Erro inesperado", body.fieldErrors);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}
