const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type RequestOptions = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  authenticated?: boolean;
};

class ApiError extends Error {
  status: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    status: number,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, headers = {}, authenticated = false } =
    options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (authenticated) {
    const token = localStorage.getItem("token");
    if (token) {
      requestHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: requestHeaders,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(
      data.error || `Request failed with status ${res.status}`,
      res.status,
      data.errors
    );
  }

  return res.json();
}

export const api = {
  get: <T>(endpoint: string, authenticated = false) =>
    request<T>(endpoint, { method: "GET", authenticated }),

  post: <T>(endpoint: string, body: unknown, authenticated = false) =>
    request<T>(endpoint, { method: "POST", body, authenticated }),

  put: <T>(endpoint: string, body: unknown, authenticated = false) =>
    request<T>(endpoint, { method: "PUT", body, authenticated }),

  patch: <T>(endpoint: string, body: unknown, authenticated = false) =>
    request<T>(endpoint, { method: "PATCH", body, authenticated }),

  delete: <T>(endpoint: string, authenticated = false) =>
    request<T>(endpoint, { method: "DELETE", authenticated }),
};

export { ApiError };
export type { RequestOptions };
