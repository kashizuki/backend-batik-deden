import * as XLSX from 'xlsx';
import { skemaPesanan } from '../validator.js';
import {
    ambilDaftarPesanan,
    tambahPesanan,
    ubahPesanan,
    hapusPesanan,
    tambahPesananMassal,
    cekPesananAda,
    cekDuplikatPesanan,
    cariDuplikatPesananMassal,
} from '../penyimpanan_data_batik.js';
import { NotFoundError } from '../exceptions/NotFoundError.js';
import { BadRequestError } from '../exceptions/BadRequestError.js';
import { ConflictError } from '../exceptions/ConflictError.js';

const PESAN_DATA_GANDA = 'Data pesanan yang sama sudah ada.';

const buatKunciDuplikat = ({ tanggal, asal_pelanggan, motif, jumlah }) =>
    JSON.stringify([
        String(tanggal).trim(),
        String(asal_pelanggan).trim().toLowerCase(),
        String(motif).trim().toLowerCase(),
        Number(jumlah),
    ]);

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE: Ambil daftar pesanan (dengan filter & paginasi opsional)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Mengambil daftar pesanan sesuai filter dan opsi paginasi.
 * @param {object} filter - { q, motif, asal_pelanggan, from, to, page, perPage }
 * @returns {Promise<{items: Array<object>, total: number, page?: number, perPage?: number}>}
 */
export const ambilPesanan = async (filter) => {
    return ambilDaftarPesanan(filter);
};

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE: Tambah satu pesanan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Menyimpan satu pesanan baru ke database.
 * @param {object} data - Data pesanan yang sudah tervalidasi.
 * @returns {Promise<object>} Baris pesanan yang baru dibuat.
 */
export const simpanPesanan = async (data) => {
    const sudahAda = await cekDuplikatPesanan(data);
    if (sudahAda) {
        throw new ConflictError(PESAN_DATA_GANDA);
    }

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
    const pesananAda = await cekPesananAda(id);
    if (!pesananAda) {
        return null;
    }

    const sudahAda = await cekDuplikatPesanan(data, id);
    if (sudahAda) {
        throw new ConflictError(PESAN_DATA_GANDA);
    }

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
const MAKS_BARIS_IMPOR = 100;

const normalisasiHeader = (h) =>
    String(h).trim().toLowerCase().replace(/\s+/g, '_');

const normalisasiBaris = (baris) => {
    const hasil = Object.fromEntries(
        Object.entries(baris).map(([k, v]) => [normalisasiHeader(k), v])
    );
    // Dukung alias header 'asal' dari FE jika kolom 'asal_pelanggan' tidak ada
    if (hasil.asal_pelanggan === undefined && hasil.asal !== undefined) {
        hasil.asal_pelanggan = hasil.asal;
    }
    return hasil;
};

const normalisasiTanggalImpor = (nilai) => {
    if (nilai === null || nilai === undefined) return undefined;
    if (typeof nilai === 'number' && Number.isFinite(nilai)) {
        // Konversi serial number tanggal Excel (epoch 1899-12-30 UTC) ke YYYY-MM-DD
        const ms = Date.UTC(1899, 11, 30) + Math.floor(nilai) * 86400000;
        return new Date(ms).toISOString().slice(0, 10);
    }
    return String(nilai).trim();
};

/**
 * Membaca buffer file spreadsheet, memvalidasi setiap baris menggunakan skemaPesanan,
 * menyimpan baris yang valid ke database secara massal, dan mengembalikan ringkasan hasil.
 *
 * @param {Buffer} fileBuffer - Buffer file Excel atau CSV yang diunggah.
 * @returns {Promise<{ringkasan: object, detail_gagal: Array}>} Ringkasan proses impor.
 * @throws {Error} Jika file tidak dapat dibaca, melebihi batas baris, atau terjadi kesalahan saat bulk insert.
 */
export const imporPesananDariFile = async (fileBuffer) => {
    // Konversi buffer file ke workbook XLSX (raw: true agar tanggal string CSV tidak terubah otomatis)
    let workbook;
    try {
        workbook = XLSX.read(fileBuffer, { type: 'buffer', raw: true });
    } catch {
        throw new BadRequestError('File tidak dapat dibaca. Pastikan format file benar.');
    }

    const namaSheet = workbook.SheetNames[0];
    const sheet = workbook.Sheets[namaSheet];

    // Konversi sheet ke array of objects; header diambil dari baris pertama
    const semuaBaris = XLSX.utils.sheet_to_json(sheet, {
        defval: null,   // sel kosong → null (agar validasi Joi bisa mendeteksi)
        raw: true,      // pertahankan nilai asli (string tanggal CSV & serial number Excel)
    });

    if (semuaBaris.length === 0) {
        throw new BadRequestError('File tidak memiliki data. Pastikan terdapat setidaknya satu baris data.');
    }

    if (semuaBaris.length > MAKS_BARIS_IMPOR) {
        throw new BadRequestError(
            `Jumlah baris melebihi batas maksimal (${MAKS_BARIS_IMPOR} baris per file).`
        );
    }

    const barisNormal = semuaBaris.map(normalisasiBaris);
    const headerAda = new Set(barisNormal.flatMap((baris) => Object.keys(baris)));
    const hilang = KOLOM_WAJIB.filter((k) => !headerAda.has(k));

    if (hilang.length > 0) {
        throw new BadRequestError(
            `Kolom wajib tidak ditemukan: ${hilang.join(', ')}. Header yang dibutuhkan: ${KOLOM_WAJIB.join(', ')}.`
        );
    }

    const kandidatValid = [];
    const daftarGagal = [];

    // Iterasi & pemisahan data: validasi setiap baris
    for (let i = 0; i < barisNormal.length; i++) {
        const baris = barisNormal[i];
        const nomorBaris = i + 2; // +2 karena baris 1 = header di Excel

        // Petakan nama kolom dari spreadsheet ke skema
        const dataBaris = {
            tanggal: normalisasiTanggalImpor(baris['tanggal']),
            motif: baris['motif'] != null ? String(baris['motif']) : undefined,
            jumlah: baris['jumlah'] != null && String(baris['jumlah']).trim() !== '' ? Number(baris['jumlah']) : undefined,
            asal_pelanggan: baris['asal_pelanggan'] != null ? String(baris['asal_pelanggan']) : undefined,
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
            kandidatValid.push({
                baris: nomorBaris,
                data: value,
                kunci: buatKunciDuplikat(value),
            });
        }
    }

    // Cek duplikat terhadap database (cukup kirim kombinasi unik) dan antarbaris dalam file
    const kandidatUnikMap = new Map();
    for (const item of kandidatValid) {
        if (!kandidatUnikMap.has(item.kunci)) {
            kandidatUnikMap.set(item.kunci, item.data);
        }
    }

    const duplikatDb = kandidatUnikMap.size > 0
        ? await cariDuplikatPesananMassal([...kandidatUnikMap.values()])
        : [];
    const kunciSudahAda = new Set(duplikatDb.map(buatKunciDuplikat));

    const daftarValid = [];
    const daftarSkipped = [];

    for (const item of kandidatValid) {
        if (kunciSudahAda.has(item.kunci)) {
            daftarSkipped.push({
                baris: item.baris,
                alasan: PESAN_DATA_GANDA,
            });
        } else {
            kunciSudahAda.add(item.kunci);
            daftarValid.push(item.data);
        }
    }

    // Penyimpanan massal: simpan semua baris valid yang tidak ganda sekaligus
    let jumlahBerhasil = 0;
    if (daftarValid.length > 0) {
        jumlahBerhasil = await tambahPesananMassal(daftarValid);
    }

    return {
        ringkasan: {
            total_diproses: semuaBaris.length,
            berhasil_disimpan: jumlahBerhasil,
            skipped: daftarSkipped.length,
            gagal: daftarGagal.length,
        },
        skipped: daftarSkipped,
        detail_gagal: daftarGagal,
    };
};
