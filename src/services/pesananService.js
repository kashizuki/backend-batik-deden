import * as XLSX from 'xlsx';
import { skemaPesanan } from '../validator.js';
import {
    tambahPesanan,
    ubahPesanan,
    tambahPesananMassal,
} from '../penyimpanan_data_batik.js';

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE: Tambah satu pesanan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Menyimpan satu pesanan baru ke database.
 * @param {object} data - Data pesanan yang sudah tervalidasi.
 * @returns {Promise<object>} Baris pesanan yang baru dibuat.
 */
export const simpanPesanan = async (data) => {
    return tambahPesanan(data);
};

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE: Ubah satu pesanan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Memperbarui pesanan yang sudah ada di database.
 * @param {number|string} id - ID pesanan yang akan diubah.
 * @param {object} data - Data pesanan yang sudah tervalidasi.
 * @returns {Promise<object|null>} Baris pesanan yang diperbarui, atau null jika tidak ditemukan.
 */
export const perbaruiPesanan = async (id, data) => {
    return ubahPesanan(id, data);
};

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE: Parsing Excel/CSV, validasi per baris, & orkestrasi impor massal
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Membaca buffer file spreadsheet, memvalidasi setiap baris menggunakan skemaPesanan,
 * menyimpan baris yang valid ke database secara massal, dan mengembalikan ringkasan hasil.
 *
 * @param {Buffer} fileBuffer - Buffer file Excel atau CSV yang diunggah.
 * @returns {Promise<{ringkasan: object, detail_gagal: Array}>} Ringkasan proses impor.
 * @throws {Error} Jika file tidak dapat dibaca atau terjadi kesalahan saat bulk insert.
 */
export const imporPesananDariFile = async (fileBuffer) => {
    // Konversi buffer file ke workbook XLSX
    let workbook;
    try {
        workbook = XLSX.read(fileBuffer, { type: 'buffer', cellDates: true });
    } catch {
        const err = new Error('File tidak dapat dibaca. Pastikan format file benar.');
        err.statusCode = 400;
        throw err;
    }

    const namaSheet = workbook.SheetNames[0];
    const sheet = workbook.Sheets[namaSheet];

    // Konversi sheet ke array of objects; header diambil dari baris pertama
    const semuaBaris = XLSX.utils.sheet_to_json(sheet, {
        defval: null,   // sel kosong → null (agar validasi Joi bisa mendeteksi)
        raw: false,     // semua nilai sebagai string agar konsisten
    });

    if (semuaBaris.length === 0) {
        const err = new Error('File tidak memiliki data. Pastikan terdapat setidaknya satu baris data.');
        err.statusCode = 400;
        throw err;
    }

    const daftarValid = [];
    const daftarGagal = [];

    // Iterasi & pemisahan data: validasi setiap baris
    for (let i = 0; i < semuaBaris.length; i++) {
        const baris = semuaBaris[i];
        const nomorBaris = i + 2; // +2 karena baris 1 = header di Excel

        // Petakan nama kolom dari spreadsheet ke skema
        const dataBaris = {
            tanggal: baris['tanggal'] ?? undefined,
            motif: baris['motif'] ?? undefined,
            jumlah: baris['jumlah'] !== null ? Number(baris['jumlah']) : undefined,
            asal_pelanggan: baris['asal_pelanggan'] ?? undefined,
        };

        const { error, value } = skemaPesanan.validate(dataBaris, { abortEarly: false });

        if (error) {
            daftarGagal.push({
                baris: nomorBaris,
                kesalahan: error.details.map((d) => ({
                    kolom: d.context?.key ?? 'tidak diketahui',
                    pesan: d.message,
                })),
            });
        } else {
            daftarValid.push(value);
        }
    }

    // Penyimpanan massal: simpan semua baris valid sekaligus
    let jumlahBerhasil = 0;
    if (daftarValid.length > 0) {
        jumlahBerhasil = await tambahPesananMassal(daftarValid);
    }

    return {
        ringkasan: {
            total_diproses: semuaBaris.length,
            berhasil_disimpan: jumlahBerhasil,
            gagal: daftarGagal.length,
        },
        detail_gagal: daftarGagal,
    };
};
