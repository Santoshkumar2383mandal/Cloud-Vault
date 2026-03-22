import { rateLimit } from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { redis } from "../lib/redis";

const store = redis ? new RedisStore({
  sendCommand: (...args: string[]) => redis!.call(args[0], ...args.slice(1)) as any,
}) : undefined;


// ─── Auth Limiters ───────────────────────────────────────────────────────────

export const loginLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many failed login attempts, please try again after 15 minutes" },
});

export const signupLimiter = rateLimit({
  store,
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many accounts created from this IP, please try again later" },
});

export const forgotPasswordLimiter = rateLimit({
  store,
  windowMs: 60 * 60 * 1000,
  limit: 2,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many reset requests, please try again later" },
});

/** Prevents refresh-token flooding / session brute-forcing */
export const refreshTokenLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many token refresh requests, please try again later" },
});

/** Prevents brute-force against an authenticated user's password */
export const changePasswordLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many password change attempts, please try again later" },
});

// ─── Storage Limiters ────────────────────────────────────────────────────────

export const uploadSignatureLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many upload requests, please try again later" },
});

/** Prevents mass folder creation that floods the DB */
export const createFolderLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many folder creation requests, please slow down" },
});

/** Prevents mass file node creation (post-upload DB abuse) */
export const createFileNodeLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many file creation requests, please slow down" },
});

/**
 * Limits signed Cloudinary URL generation — each call hits the DB to
 * verify ownership and incurs CDN cost.
 */
export const fileAccessUrlLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many file access requests, please slow down" },
});

/** Prevents bulk delete abuse */
export const deleteLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many delete requests, please slow down" },
});

// ─── Sharing Limiters ────────────────────────────────────────────────────────

/** Prevents share-invite spam which may trigger emails/notifications */
export const createShareLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many share requests, please try again later" },
});

// ─── Public Link Limiters ───────────────────────────────────────────────────

/** Prevents public link flooding by authenticated users */
export const createPublicLinkLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many public link creation requests, please try again later" },
});

/**
 * Protects unauthenticated token-based endpoints against scraping and
 * token enumeration attacks.
 */
export const publicTokenLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests on this public link, please try again later" },
});

/**
 * Stricter limiter for unauthenticated signed-URL generation.
 * Each hit is a DB check + CDN signed URL — highest external cost.
 */
export const publicFileAccessLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many file access requests on this public link, please try again later" },
});

// ─── Search Limiter ──────────────────────────────────────────────────────────

/** Full-text DB queries are expensive; prevents automated scraping */
export const searchLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many search requests, please slow down" },
});

// ─── Admin Limiter ───────────────────────────────────────────────────────────

/** Admin aggregation queries (activity feed, recent shares) are expensive */
export const adminLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many admin requests, please slow down" },
});

// ─── Trash Limiter ───────────────────────────────────────────────────────────

/** Prevents abusive bulk operations (empty trash, restore all) */
export const trashActionLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many bulk trash operations, please slow down" },
});

// ─── File Version Limiter ────────────────────────────────────────────────────

/** Protects CPU-intensive actions like diffing large text files or restoring */
export const fileVersionLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many file version requests, please slow down" },
});

// ─── Star Limiter ────────────────────────────────────────────────────────────

/** Prevents spamming DB toggles for starring/unstarring nodes */
export const starActionLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many star operations, please slow down" },
});

// ─── Feed Limiter ────────────────────────────────────────────────────────────

/** Protects complex aggregation lists (Dashboard, Recent) */
export const feedLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many dashboard/feed requests, please slow down" },
});

// ─── Global API Limiter ──────────────────────────────────────────────────────

// Catch-all safety net applied to the /api router.
// Protects any future endpoints that do not have their own limiter.
export const globalApiLimiter = rateLimit({
  store,
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
});