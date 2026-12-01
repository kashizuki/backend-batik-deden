import pool from './config/db.js';

/**
 * Menambahkan satu pesanan baru ke tabel pesanan (INSERT).
 * @param {object} data - { tanggal, motif, jumlah, asal_pelanggan }
 * @returns {Promise<object>} Baris pesanan yang baru dibuat.
 */
export const tambahPesanan = async ({ tanggal, motif, jumlah, asal_pelanggan }) => {
    const query = {
        text: `INSERT INTO pesanan (tanggal, motif, jumlah, asal_pelanggan)
               VALUES ($1, $2, $3, $4)
               RETURNING *`,
        values: [tanggal, motif, jumlah, asal_pelanggan],
    };
    const result = await pool.query(query);
    return result.rows[0];
};

/**
 * Mengubah data pesanan yang sudah ada (UPDATE).
 * @param {number|string} id - ID pesanan yang akan diubah.
 * @param {object} data - { tanggal, motif, jumlah, asal_pelanggan }
 * @returns {Promise<object|null>} Baris pesanan yang sudah diperbarui, atau null jika tidak ditemukan.
 */
export const ubahPesanan = async (id, { tanggal, motif, jumlah, asal_pelanggan }) => {
    const query = {
        text: `UPDATE pesanan
               SET tanggal = $1, motif = $2, jumlah = $3, asal_pelanggan = $4
               WHERE id = $5
               RETURNING *`,
        values: [tanggal, motif, jumlah, asal_pelanggan, id],
    };
    const result = await pool.query(query);
    return result.rows[0] ?? null;
};

/**
 * Menghapus satu pesanan berdasarkan ID (DELETE).
 * @param {number|string} id - ID pesanan yang akan dihapus.
 * @returns {Promise<{id: number}|null>} ID baris yang terhapus, atau null jika tidak ditemukan.
 */
export const hapusPesanan = async (id) => {
    const query = {
        text: `DELETE FROM pesanan
               WHERE id = $1
               RETURNING id`,
        values: [id],
    };
    const result = await pool.query(query);
    return result.rows[0] ?? null;
};

/**
 * Menyimpan banyak pesanan sekaligus ke tabel pesanan (Bulk INSERT).
 * @param {Array<object>} daftarData - Array of { tanggal, motif, jumlah, asal_pelanggan }
 * @returns {Promise<number>} Jumlah baris yang berhasil disimpan.
 */
export const tambahPesananMassal = async (daftarData) => {
    if (!daftarData || daftarData.length === 0) return 0;

    // Bangun parameterisasi query dinamis: ($1,$2,$3,$4), ($5,$6,$7,$8), ...
    const nilaiParams = [];
    const placeholder = daftarData.map((item, idx) => {
        const base = idx * 4;
        nilaiParams.push(item.tanggal, item.motif, item.jumlah, item.asal_pelanggan);
        return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
    });

    const query = {
        text: `INSERT INTO pesanan (tanggal, motif, jumlah, asal_pelanggan)
               VALUES ${placeholder.join(', ')}`,
        values: nilaiParams,
    };

    const result = await pool.query(query);
    return result.rowCount;
};
