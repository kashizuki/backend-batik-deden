// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE: Validasi ekstensi file unggahan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Middleware yang memastikan file yang diunggah berekstensi .xlsx, .xls, atau .csv.
 * Harus dipasang setelah multer memproses file (req.file tersedia).
 */
export const validasiTipeFile = (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({ status: 'gagal', pesan: 'File tidak ditemukan. Harap unggah file Excel atau CSV.' });
    }

    const namaFile = req.file.originalname.toLowerCase();
    const ekstensiDiizinkan = ['.xlsx', '.xls', '.csv'];
    const ekstensi = namaFile.substring(namaFile.lastIndexOf('.'));

    if (!ekstensiDiizinkan.includes(ekstensi)) {
        return res.status(400).json({
            status: 'gagal',
            pesan: `Tipe file tidak didukung. Hanya file ${ekstensiDiizinkan.join(', ')} yang diizinkan.`,
        });
    }

    next();
};
