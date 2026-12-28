export interface ApiResponse<T> {
  ok: boolean;
  code: number;
  msg: string | null;
  result: T;
}

export class LcscApiError extends Error {
  constructor(
    readonly code: number | null,
    readonly msg: string | null,
    readonly status?: number,
  ) {
    super(
      status !== undefined
        ? `API error (HTTP ${status}): code=${code}, msg=${msg}`
        : `API error: code=${code}, msg=${msg}`,
    );
    this.name = "LcscApiError";
  }
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export function parseDate(date: string | null | undefined): Date {
  return new Date(String(date ?? "").replace(" ", "T") + "+08:00");
}

export async function fetchApi<T>(
  url: string,
  params: QueryParams = {},
  init: RequestInit = {},
): Promise<T> {
  const target = new URL(url, globalThis.location?.href);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      target.searchParams.append(key, String(value));
    }
  }
  if (!init.credentials) init.credentials = "include";
  const resp = await fetch(target, init);
  if (!resp.ok) throw new LcscApiError(null, resp.statusText, resp.status);
  const data: ApiResponse<T> = await resp.json();
  if (!data.ok || data.code !== 200) {
    throw new LcscApiError(data.code, data.msg);
  }
  return data.result;
}
