/**
 * HTTP layer for the orval-generated client. Every generated request routes
 * through `customFetch`, which prefixes the API base URL, sets JSON headers,
 * unwraps the body, and throws a typed `HttpError` on non-2xx responses.
 */

const getBaseUrl = (): string =>
  import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly statusText: string,
    readonly body: unknown,
  ) {
    super(`HTTP ${status} ${statusText}`);
    this.name = "HttpError";
  }
}

export const customFetch = async <T>(
  url: string,
  options: RequestInit = {},
): Promise<T> => {
  const response = await fetch(`${getBaseUrl()}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const contentType = response.headers.get("content-type") ?? "";
  const body: unknown = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new HttpError(response.status, response.statusText, body);
  }

  return body as T;
};
