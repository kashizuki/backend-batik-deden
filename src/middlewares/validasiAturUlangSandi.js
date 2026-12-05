import { skemaAturUlangSandi } from '../validators/authValidator.js';

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE: Validasi body request atur ulang kata sandi
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Middleware yang memvalidasi payload atur ulang sandi menggunakan skemaAturUlangSandi (Joi).
 * Jika valid, hasil validasi disimpan ke req.dataAturUlangSandi dan dilanjutkan ke next().
 * Jika tidak valid, langsung mengembalikan respons 400 dengan daftar kesalahan.
 */
export const validasiAturUlangSandi = (req, res, next) => {
    const payload = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const { error, value } = skemaAturUlangSandi.validate(payload, { abortEarly: false });

    if (error) {
        const daftarKesalahan = error.details.map((d) => ({
            kolom: d.context?.key ?? 'tidak diketahui',
            pesan: d.message,
        }));
        return res.status(400).json({
            status: 'gagal',
            pesan: 'Data atur ulang kata sandi tidak valid. Periksa kolom yang bermasalah.',
            kesalahan: daftarKesalahan,
        });
    }

    req.dataAturUlangSandi = value;
    next();
};
