// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE: Validasi parameter ID pada URL
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Middleware yang memastikan parameter :id adalah bilangan bulat positif.
 * Menolak huruf, nol, bilangan negatif, atau desimal dengan status 400.
 * Jika valid, nilai integer disimpan ke req.idPesanan dan dilanjutkan ke next().
 */
export const validasiId = (req, res, next) => {
    const { id } = req.params;

    if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            status: 'gagal',
            pesan: 'ID pesanan harus berupa bilangan bulat positif.',
        });
    }

    const idNumerik = Number(id);
    const MAX_PG_INT = 2147483647;
    if (!Number.isSafeInteger(idNumerik) || idNumerik > MAX_PG_INT) {
        return res.status(400).json({
            status: 'gagal',
            pesan: 'ID pesanan melebihi batas bilangan bulat yang valid.',
        });
    }

    req.idPesanan = idNumerik;
    next();
};
