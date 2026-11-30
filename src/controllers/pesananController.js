import {
    simpanPesanan,
    perbaruiPesanan,
    imporPesananDariFile,
} from '../services/pesananService.js';

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Tambah pesanan tunggal
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/pesanan
 * Data sudah divalidasi oleh middleware validasiPesanan (tersedia di req.dataPesanan).
 */
export const handleTambahPesanan = async (req, res) => {
    try {
        const pesananBaru = await simpanPesanan(req.dataPesanan);
        return res.status(201).json({
            status: 'berhasil',
            pesan: 'Pesanan berhasil ditambahkan.',
            data: pesananBaru,
        });
    } catch (err) {
        console.error('Gagal menyimpan pesanan:', err.message);
        return res.status(500).json({ status: 'gagal', pesan: 'Terjadi kesalahan pada server.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Ubah pesanan tunggal
// ─────────────────────────────────────────────────────────────────────────────

/**
 * PUT /api/v1/pesanan/:id
 * Data sudah divalidasi oleh middleware validasiPesanan (tersedia di req.dataPesanan).
 */
export const handleUbahPesanan = async (req, res) => {
    const { id } = req.params;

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
        console.error('Gagal memperbarui pesanan:', err.message);
        return res.status(500).json({ status: 'gagal', pesan: 'Terjadi kesalahan pada server.' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Impor massal dari file Excel / CSV
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/pesanan/impor
 * Mendelegasikan parsing, validasi per baris, dan bulk insert ke pesananService.
 */
export const handleImporPesanan = async (req, res) => {
    try {
        const { ringkasan, detail_gagal } = await imporPesananDariFile(req.file.buffer);
        return res.status(207).json({
            status: 'selesai',
            ringkasan,
            detail_gagal,
        });
    } catch (err) {
        const statusCode = err.statusCode ?? 500;
        const pesan = statusCode === 500
            ? 'Terjadi kesalahan saat menyimpan data ke database.'
            : err.message;
        console.error('Gagal impor pesanan:', err.message);
        return res.status(statusCode).json({ status: 'gagal', pesan });
    }
};
