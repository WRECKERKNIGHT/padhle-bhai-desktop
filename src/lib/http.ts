export class RequestError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function readJson<T>(request: Request, maxBytes = 64 * 1024): Promise<T> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new RequestError("Request is too large.", 413);
  const text = await request.text();
  if (text.length > maxBytes) throw new RequestError("Request is too large.", 413);
  if (!text.trim()) throw new RequestError("Empty request body.");
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new RequestError("Invalid JSON.");
  }
}

export function noStore(headers?: HeadersInit) {
  return {
    "Cache-Control": "no-store, max-age=0",
    ...headers,
  };
}
