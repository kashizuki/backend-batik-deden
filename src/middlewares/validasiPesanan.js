import { skemaPesanan } from '../validator.js';

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE: Validasi body request pesanan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Middleware yang memvalidasi payload pesanan menggunakan skemaPesanan (Joi).
 * Jika valid, hasil validasi disimpan ke req.dataPesanan dan dilanjutkan ke next().
 * Jika tidak valid, langsung mengembalikan respons 400 dengan daftar kesalahan.
 */
export const validasiPesanan = (req, res, next) => {
    const payload = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const { error, value } = skemaPesanan.validate(payload, { abortEarly: false });

    if (error) {
        const daftarKesalahan = error.details.map((d) => ({
            kolom: d.context?.key ?? 'tidak diketahui',
            pesan: d.message,
        }));
        return res.status(400).json({
            status: 'gagal',
            pesan: 'Data tidak valid. Periksa kolom yang bermasalah.',
            kesalahan: daftarKesalahan,
        });
    }

    req.dataPesanan = value;
    next();
};
