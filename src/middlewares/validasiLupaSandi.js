import { skemaLupaSandi } from '../validators/authValidator.js';

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE: Validasi body request lupa kata sandi
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Middleware yang memvalidasi payload lupa sandi menggunakan skemaLupaSandi (Joi).
 * Jika valid, hasil validasi disimpan ke req.dataLupaSandi dan dilanjutkan ke next().
 * Jika tidak valid, langsung mengembalikan respons 400 dengan daftar kesalahan.
 */
export const validasiLupaSandi = (req, res, next) => {
    const payload = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const { error, value } = skemaLupaSandi.validate(payload, { abortEarly: false });

    if (error) {
        const daftarKesalahan = error.details.map((d) => ({
            kolom: d.context?.key ?? 'tidak diketahui',
            pesan: d.message,
        }));
        return res.status(400).json({
            status: 'gagal',
            pesan: 'Data permintaan tidak valid. Periksa kolom yang bermasalah.',
            kesalahan: daftarKesalahan,
        });
    }

    req.dataLupaSandi = value;
    next();
};
