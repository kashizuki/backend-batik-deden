import rateLimit from 'express-rate-limit';

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE: Pembatasan percobaan login gagal (rate limiter)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Membatasi percobaan login gagal maksimal 5 kali per 15 menit per alamat IP.
 * Login yang berhasil tidak dihitung sebagai percobaan (skipSuccessfulRequests: true).
 */
export const batasLoginGagal = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 menit
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: true,
    handler: (req, res, _next, options) => {
        const retryAfter = req.rateLimit?.resetTime
            ? Math.max(1, Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000))
            : Math.ceil(options.windowMs / 1000);

        res.setHeader('Retry-After', String(retryAfter));
        return res.status(options.statusCode).json({
            message: 'Terlalu banyak percobaan.',
            retryAfter,
        });
    },
});
