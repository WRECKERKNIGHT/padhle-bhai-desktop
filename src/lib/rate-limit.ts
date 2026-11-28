import "server-only";
import { createHash } from "node:crypto";

type LimitInput = {
  bucket: string;
  id: string;
  limit: number;
  windowMs: number;
};

type LimitResult = {
  ok: boolean;
  remaining: number;
  retryAfter: number;
  backend: "redis" | "memory";
};

type MemoryEntry = {
  count: number;
  resetAt: number;
};

const memory = new Map<string, MemoryEntry>();
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

function hash(value: string) {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

export function requestIdentity(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  const agent = request.headers.get("user-agent") ?? "unknown";
  return hash(`${ip}|${agent}`);
}

async function redis(command: (string | number)[]) {
  if (!REDIS_URL || !REDIS_TOKEN) throw new Error("Redis is not configured.");
  const response = await fetch(REDIS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const payload = (await response.json()) as { result?: unknown; error?: string };
  if (!response.ok || payload.error) throw new Error(payload.error ?? `Redis ${response.status}`);
  return payload.result;
}

function memoryLimit(key: string, limit: number, windowMs: number): LimitResult {
  const now = Date.now();
  if (memory.size > 5000) {
    for (const [entryKey, entry] of memory) {
      if (entry.resetAt <= now) memory.delete(entryKey);
    }
  }
  const current = memory.get(key);
  if (!current || current.resetAt <= now) {
    const resetAt = now + windowMs;
    memory.set(key, { count: 1, resetAt });
    return { ok: true, remaining: limit - 1, retryAfter: Math.ceil(windowMs / 1000), backend: "memory" };
  }
  current.count += 1;
  return {
    ok: current.count <= limit,
    remaining: Math.max(0, limit - current.count),
    retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    backend: "memory",
  };
}

export async function rateLimit({ bucket, id, limit, windowMs }: LimitInput): Promise<LimitResult> {
  const key = `padhle:limit:${bucket}:${id}`;
  if (REDIS_URL && REDIS_TOKEN) {
    try {
      const count = Number(await redis(["INCR", key]));
      if (count === 1) await redis(["PEXPIRE", key, windowMs]);
      return {
        ok: count <= limit,
        remaining: Math.max(0, limit - count),
        retryAfter: count <= limit ? Math.ceil(windowMs / 1000) : Math.ceil(windowMs / 1000),
        backend: "redis",
      };
    } catch {
      return memoryLimit(key, limit, windowMs);
    }
  }
  return memoryLimit(key, limit, windowMs);
}

export function rateLimitHeaders(result: LimitResult) {
  return {
    "X-RateLimit-Remaining": String(result.remaining),
    "Retry-After": String(result.retryAfter),
  };
}
