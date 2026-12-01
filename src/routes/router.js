import { Router } from 'express';
import multer from 'multer';
import {
    handleTambahPesanan,
    handleUbahPesanan,
    handleHapusPesanan,
    handleImporPesanan,
} from '../controllers/pesananController.js';
import { handleLogin, handleLogout } from '../controllers/authController.js';
import { validasiTipeFile } from '../middlewares/validasiTipeFile.js';
import { validasiPesanan } from '../middlewares/validasiPesanan.js';
import { validasiId } from '../middlewares/validasiId.js';
import { validasiLogin } from '../middlewares/validasiLogin.js';
import { verifikasiToken } from '../middlewares/verifikasiToken.js';

const router = Router();

// Konfigurasi multer: simpan file di memori (buffer) agar bisa dibaca langsung
const upload = multer({ storage: multer.memoryStorage() });

// ─── Rute Autentikasi ─────────────────────────────────────────────────────────

// POST /api/v1/auth/login  → login admin
router.post('/auth/login', validasiLogin, handleLogin);

// POST /api/v1/auth/logout  → logout admin
router.post('/auth/logout', handleLogout);

// ─── Rute Input Tunggal ───────────────────────────────────────────────────────

// POST /api/v1/pesanan  → tambah satu pesanan
router.post('/pesanan', verifikasiToken, validasiPesanan, handleTambahPesanan);

// PUT /api/v1/pesanan/:id  → ubah satu pesanan berdasarkan ID
router.put('/pesanan/:id', verifikasiToken, validasiId, validasiPesanan, handleUbahPesanan);

// DELETE /api/v1/pesanan/:id  → hapus satu pesanan berdasarkan ID
router.delete('/pesanan/:id', verifikasiToken, validasiId, handleHapusPesanan);

// ─── Rute Input Massal ────────────────────────────────────────────────────────

// POST /api/v1/pesanan/impor  → impor banyak pesanan dari file Excel/CSV
// Urutan middleware: verifikasi token → upload file → validasi tipe → proses impor
router.post('/pesanan/impor', verifikasiToken, upload.single('file'), validasiTipeFile, handleImporPesanan);

export default router;

