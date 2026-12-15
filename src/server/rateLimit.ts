const WINDOW_MS = 60_000;
const DEFAULT_MAX_REQUESTS_PER_WINDOW = 10;

export function getMaxRequestsPerWindow(
  env: Record<string, string | undefined> = process.env,
): number {
  const custom = env.TIMELINES_RATE_LIMIT_MAX;
  if (custom) {
    const parsed = Number(custom);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return DEFAULT_MAX_REQUESTS_PER_WINDOW;
}

type RateLimitBucket = {
  count: number;
  windowStartedAt: number;
};

const buckets = new Map<string, RateLimitBucket>();

const MAX_CONCURRENT_GENERATIONS = 2;
let activeGenerations = 0;

export function acquireGenerationSlot(): boolean {
  if (activeGenerations >= MAX_CONCURRENT_GENERATIONS) {
    return false;
  }
  activeGenerations += 1;
  return true;
}

export function releaseGenerationSlot(): void {
  activeGenerations = Math.max(0, activeGenerations - 1);
}

export function getActiveGenerations(): number {
  return activeGenerations;
}

export function resetGenerationConcurrency(): void {
  activeGenerations = 0;
}

export function isProxyTrusted(env: Record<string, string | undefined> = process.env): boolean {
  const value = env.TIMELINES_TRUST_PROXY?.trim().toLowerCase();
  return value === "true" || value === "1" || value === "yes";
}

export function resolveClientKey(
  request: Request,
  options: {
    trustProxy?: boolean;
    env?: Record<string, string | undefined>;
  } = {},
): string {
  const trustProxy = options.trustProxy ?? isProxyTrusted(options.env);

  if (!trustProxy) {
    return "direct";
  }

  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();

  return forwardedFor || realIp || "direct";
}

export function checkGenerationRateLimit(
  key: string,
  now = Date.now(),
  maxRequests = getMaxRequestsPerWindow(),
) {
  const current = buckets.get(key);

  if (!current || now - current.windowStartedAt >= WINDOW_MS) {
    buckets.set(key, { count: 1, windowStartedAt: now });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      retryAfterSeconds: 0,
    };
  }

  if (current.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((WINDOW_MS - (now - current.windowStartedAt)) / 1000),
      ),
    };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - current.count,
    retryAfterSeconds: 0,
  };
}

export function resetGenerationRateLimit() {
  buckets.clear();
}
