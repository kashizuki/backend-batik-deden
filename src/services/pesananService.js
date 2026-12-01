import * as XLSX from 'xlsx';
import { skemaPesanan } from '../validator.js';
import {
    tambahPesanan,
    ubahPesanan,
    hapusPesanan,
    tambahPesananMassal,
} from '../penyimpanan_data_batik.js';
import { NotFoundError } from '../exceptions/NotFoundError.js';
import { BadRequestError } from '../exceptions/BadRequestError.js';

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
// SERVICE: Hapus satu pesanan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Menghapus satu pesanan berdasarkan ID dari database.
 * @param {number|string} id - ID pesanan yang akan dihapus.
 * @returns {Promise<{id: number}>} Objek berisi ID pesanan yang terhapus.
 * @throws {Error} Dengan statusCode 404 jika pesanan tidak ditemukan.
 */
export const hapusPesananById = async (id) => {
    const barisTerhapus = await hapusPesanan(id);

    if (!barisTerhapus) {
        throw new NotFoundError('Pesanan tidak ditemukan');
    }

    return barisTerhapus;
};

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE: Parsing Excel/CSV, validasi per baris, & orkestrasi impor massal
// ─────────────────────────────────────────────────────────────────────────────

const KOLOM_WAJIB = ['tanggal', 'motif', 'jumlah', 'asal_pelanggan'];

const normalisasiHeader = (h) =>
    String(h).trim().toLowerCase().replace(/\s+/g, '_');

const normalisasiBaris = (baris) =>
    Object.fromEntries(
        Object.entries(baris).map(([k, v]) => [normalisasiHeader(k), v])
    );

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
        throw new BadRequestError('File tidak dapat dibaca. Pastikan format file benar.');
    }

    const namaSheet = workbook.SheetNames[0];
    const sheet = workbook.Sheets[namaSheet];

    // Konversi sheet ke array of objects; header diambil dari baris pertama
    const semuaBaris = XLSX.utils.sheet_to_json(sheet, {
        defval: null,   // sel kosong → null (agar validasi Joi bisa mendeteksi)
        raw: false,     // semua nilai sebagai string agar konsisten
    });

    if (semuaBaris.length === 0) {
        throw new BadRequestError('File tidak memiliki data. Pastikan terdapat setidaknya satu baris data.');
    }

    const barisNormal = semuaBaris.map(normalisasiBaris);
    const headerAda = new Set(barisNormal.flatMap((baris) => Object.keys(baris)));
    const hilang = KOLOM_WAJIB.filter((k) => !headerAda.has(k));

    if (hilang.length > 0) {
        throw new BadRequestError(
            `Kolom wajib tidak ditemukan: ${hilang.join(', ')}. Header yang dibutuhkan: ${KOLOM_WAJIB.join(', ')}.`
        );
    }

    const daftarValid = [];
    const daftarGagal = [];

    // Iterasi & pemisahan data: validasi setiap baris
    for (let i = 0; i < barisNormal.length; i++) {
        const baris = barisNormal[i];
        const nomorBaris = i + 2; // +2 karena baris 1 = header di Excel

        // Petakan nama kolom dari spreadsheet ke skema
        const dataBaris = {
            tanggal: baris['tanggal'] ?? undefined,
            motif: baris['motif'] ?? undefined,
            jumlah: baris['jumlah'] != null ? Number(baris['jumlah']) : undefined,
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
