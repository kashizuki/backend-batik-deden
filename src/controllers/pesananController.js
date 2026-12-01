import {
    simpanPesanan,
    perbaruiPesanan,
    hapusPesananById,
    imporPesananDariFile,
} from '../services/pesananService.js';

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Tambah pesanan tunggal
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/pesanan
 * Data sudah divalidasi oleh middleware validasiPesanan (tersedia di req.dataPesanan).
 */
export const handleTambahPesanan = async (req, res, next) => {
    try {
        const pesananBaru = await simpanPesanan(req.dataPesanan);
        return res.status(201).json({
            status: 'berhasil',
            pesan: 'Pesanan berhasil ditambahkan.',
            data: pesananBaru,
        });
    } catch (err) {
        return next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Ubah pesanan tunggal
// ─────────────────────────────────────────────────────────────────────────────

/**
 * PUT /api/v1/pesanan/:id
 * Data sudah divalidasi oleh middleware validasiPesanan (tersedia di req.dataPesanan).
 */
export const handleUbahPesanan = async (req, res, next) => {
    const id = req.idPesanan;

    try {
        const pesananDiperbarui = await perbaruiPesanan(id, req.dataPesanan);

        if (!pesananDiperbarui) {
            return res.status(404).json({
                status: 'gagal',
                pesan: `Pesanan dengan id ${id} tidak ditemukan.`,
            });
        }

        return res.status(200).json({
            status: 'berhasil',
            pesan: 'Pesanan berhasil diperbarui.',
            data: pesananDiperbarui,
        });
    } catch (err) {
        return next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Hapus pesanan tunggal
// ─────────────────────────────────────────────────────────────────────────────

/**
 * DELETE /api/v1/pesanan/:id
 * ID sudah divalidasi oleh middleware validasiId (tersedia di req.idPesanan).
 */
export const handleHapusPesanan = async (req, res, next) => {
    try {
        const pesananTerhapus = await hapusPesananById(req.idPesanan);

        return res.status(200).json({
            status: 'berhasil',
            pesan: 'Pesanan berhasil dihapus.',
            data: pesananTerhapus,
        });
    } catch (err) {
        return next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Impor massal dari file Excel / CSV
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/pesanan/impor
 * Mendelegasikan parsing, validasi per baris, dan bulk insert ke pesananService.
 */
export const handleImporPesanan = async (req, res, next) => {
    try {
        const { ringkasan, detail_gagal } = await imporPesananDariFile(req.file.buffer);
        return res.status(207).json({
            status: 'selesai',
            ringkasan,
            detail_gagal,
        });
    } catch (err) {
        return next(err);
    }
};
