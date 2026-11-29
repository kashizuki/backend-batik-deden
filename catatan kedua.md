# Catatan Serah Terima: Catatan Kedua

Dokumen ini merupakan catatan serah terima kedua yang memuat perkembangan proyek, pembaharuan tujuan akhir, evaluasi draf terakhir kode, serta keputusan-keputusan teknis dan arsitektur yang telah disepakati pada repositori backend ini.

---

## 1. Tujuan Akhir yang Baru di Folder Ini

Berdasarkan perkembangan terkini dan konfigurasi database spesifik yang telah ditentukan (`data_penjualan_batik_deden`), tujuan akhir proyek ini diperbarui menjadi:

1. **Pembangunan RESTful API Backend Penjualan Batik Deden**:
   - Membangun layanan API berbasis **Express.js** untuk mengelola data operasional/penjualan Batik Deden (meliputi operasi CRUD produk/catatan penjualan/transaksi).
2. **Integrasi Penuh Database Relasional (PostgreSQL)**:
   - Menghubungkan aplikasi ke database PostgreSQL `data_penjualan_batik_deden` menggunakan mekanisme *connection pooling* (`pg.Pool`) yang efisien dan stabil.
3. **Penerapan Arsitektur Bersih & Modular (*Clean Architecture*)**:
   - Mengalirkan alur kerja request secara terstruktur: 
     $$\text{Client (Postman/Frontend)} \longrightarrow \text{Router} \longrightarrow \text{Controller} \longrightarrow \text{Model / Query DB} \longrightarrow \text{PostgreSQL}$$
4. **Validasi Data & Penanganan Error yang Andal**:
   - Memastikan setiap data payload divalidasi secara ketat menggunakan **Joi** sebelum dieksekusi ke database, serta menyediakan respons HTTP status code yang konsisten.

---

## 2. Draf Terakhir

Berikut adalah rangkuman status dan kondisi draf seluruh komponen di dalam proyek saat ini:

### A. Konfigurasi Lingkungan (`.env` & `.gitignore`)
- **Status:** **Selesai Dibuat**.
- File `.env` telah memuat konfigurasi server dan kredensial database:
  - Server: `PORT=3000`, `HOST=localhost`
  - PostgreSQL: `PGUSER=developer`, `PGHOST=localhost`, `PGDATABASE=data_penjualan_batik_deden`, `PGPORT=5432`
- File `.gitignore` telah aktif mengabaikan `.env` dan `node_modules` demi keamanan kredensial.

### B. Konfigurasi Entry Point (`src/server.js`)
- **Status:** **Selesai & Siap Digunakan**.
- Menggunakan ES Module modern (`import express from 'express'`).
- Mengaktifkan parser middleware `app.use(express.json())`.
- Menggunakan pembacaan dinamis variabel lingkungan port dan host dengan fallback default.

### C. Draf Modul Koneksi Database (`src/db.js`)
- **Status:** **Draf Awal Tersedia (Perlu Penyesuaian Teknis)**.
- Telah ditulis logika inisialisasi `Pool` yang memetakan variabel dari `process.env`.
- **Catatan Penyesuaian Syntax (Quick Fix needed):**
  - Import dan ekstraksi: Perlu diselaraskan menjadi `import pg from 'pg'; const { Pool } = pg;`.
  - Typo pemanggilan method: `pool.connent()` perlu diperbaiki menjadi `pool.connect()`.
  - Typo penanganan pesan error: `err.messasge` perlu diperbaiki menjadi `err.message`.
  - Belum adanya `export default pool;` agar modul pool dapat diimpor oleh layer controller/model.

### D. Layer Aplikasi (`src/router.js`, `src/controller.js`, `src/notes.js`)
- **Status:** **Struktur Terbentuk (0 Byte / Siap Diisi)**.
- File-file ini telah disiapkan sebagai wadah implementasi endpoint, handler logika bisnis, dan query SQL.

### E. Manajemen Dependensi (`package.json`)
- **Status:** **Selesai**.
- Seluruh pustaka esensial (`express`, `pg`, `dotenv`, `joi`, serta `nodemon` untuk hot reload) telah terpasang dengan baik.

---

## 3. Keputusan

Berikut adalah keputusan-keputusan teknis, arsitektural, dan manajerial yang telah ditetapkan untuk kelanjutan proyek ini:

1. **Keputusan Domain & Nama Database**:
   - Menetapkan database target adalah **`data_penjualan_batik_deden`**, mengubah fokus aplikasi dari sekadar demo umum menjadi sistem pencatatan/penjualan batik.
2. **Keputusan Manajemen Koneksi Menggunakan `Pool`**:
   - Memilih menggunakan `Pool` daripada single `Client` dari paket `pg`. Alasan: `Pool` mengelola koneksi jamak secara otomatis, lebih tahan terhadap konkurensi request tinggi, dan tidak memutus server saat salah satu client idle/selesai.
3. **Keputusan Arsitektur Modular (*Separation of Concerns*)**:
   - Menolak pendekatan monolitik satu file (`main.js`). Seluruh rute dipusatkan di `router.js`, logika validasi dan response di `controller.js`, koneksi di `db.js`, dan eksekusi query data di layer model/notes.
4. **Keputusan Keamanan Variabel Lingkungan**:
   - Seluruh kredensial sensitif wajib diletakkan di file `.env` dan diakses melalui `process.env`, tanpa ada kredensial yang di-*hardcode* di dalam berkas kode sumber.
5. **Keputusan Standarisasi Modul JavaScript Modern**:
   - Seluruh basis kode menggunakan sintaks **ES Module (`import`/`export`)** dengan pengaturan `"type": "module"` pada `package.json`.

---

## 4. Langkah Prioritas Selanjutnya

1. Melakukan perbaikan kecil (*refactoring*) pada [src/db.js](file:///c:/Users/ASUS/Desktop/Project%20Dicoding/backend/src/db.js) agar koneksi ke `data_penjualan_batik_deden` berhasil diuji coba.
2. Membuat tabel yang diperlukan di database PostgreSQL `data_penjualan_batik_deden`.
3. Mengisi implementasi rute pada [src/router.js](file:///c:/Users/ASUS/Desktop/Project%20Dicoding/backend/src/router.js) dan handler pada [src/controller.js](file:///c:/Users/ASUS/Desktop/Project%20Dicoding/backend/src/controller.js).
