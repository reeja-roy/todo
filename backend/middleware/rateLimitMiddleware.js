/**
 * Creates a simple in-memory fixed-window rate limiter middleware keyed by client IP.
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  maxRequests = 20,
} = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      if (hits.size > 10000) {
        hits.clear();
      }
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= maxRequests) {
      return res.status(429).json({
        message: "Too many requests, please try again later",
      });
    }

    entry.count += 1;
    return next();
  };
};
