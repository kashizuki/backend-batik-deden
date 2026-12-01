import { skemaLogin } from '../validators/authValidator.js';

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE: Validasi body request login
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Middleware yang memvalidasi payload login menggunakan skemaLogin (Joi).
 * Jika valid, hasil validasi disimpan ke req.dataLogin dan dilanjutkan ke next().
 * Jika tidak valid, langsung mengembalikan respons 400 dengan daftar kesalahan.
 */
export const validasiLogin = (req, res, next) => {
    const payload = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const { error, value } = skemaLogin.validate(payload, { abortEarly: false });

    if (error) {
        const daftarKesalahan = error.details.map((d) => ({
            kolom: d.context?.key ?? 'tidak diketahui',
            pesan: d.message,
        }));
        return res.status(400).json({
            status: 'gagal',
            pesan: 'Data login tidak valid. Periksa kolom yang bermasalah.',
            kesalahan: daftarKesalahan,
        });
    }

    req.dataLogin = value;
    next();
};

