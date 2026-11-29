# Catatan Serah Terima: Catatan Ketiga (Diperbarui)

Dokumen ini merupakan pembaruan catatan serah terima ketiga yang merefleksikan perubahan nama entitas utama dari *notes* menjadi **penyimpanan data batik**, implementasi database migration terbaru menggunakan `node-pg-migrate`, pembaruan tujuan akhir, serta status draf kode terkini di repositori.

---

## 1. Tujuan Akhir

1. **Pembangunan RESTful API Backend Sistem Penyimpanan Data Batik Deden**:
   - Membangun layanan API backend berbasis **Express.js** yang dikhususkan untuk mengelola dan mencatat inventaris/penjualan produk Batik Deden.
2. **Manajemen Skema Database Tabel `penyimpanan_data_batik` Terversi**:
   - Mengelola pembuatan dan evolusi struktur tabel database `penyimpanan_data_batik` pada PostgreSQL secara terprogram dan terstandarisasi (*version-controlled*) menggunakan **`node-pg-migrate`**.
   - Menyediakan kemampuan eksekusi pembuatan tabel (`up`) dan pembatalan (*rollback* / `down`) secara otomatis tanpa perlu manipulasi manual di database GUI/pgAdmin.
3. **Penerapan Arsitektur Berlapis (*Clean Architecture*)**:
   - Menata alur data secara terstruktur dan modular:
     $$\text{Client (HTTP/Postman)} \longrightarrow \text{Router} \longrightarrow \text{Controller (Validasi Joi)} \longrightarrow \text{Penyimpanan Data Batik (Query DB)} \longrightarrow \text{PostgreSQL Pool}$$
4. **Implementasi Operasi CRUD Lengkap untuk Data Batik**:
   - Menyediakan endpoint lengkap: Menambahkan data batik baru, menampilkan seluruh daftar batik, menampilkan detail batik berdasarkan ID, memperbarui data batik, dan menghapus data batik dengan respon status code HTTP yang standar dan aman.

---

## 2. Keputusan

Berikut adalah keputusan teknis, domain, dan arsitektural terbaru yang telah ditetapkan:

1. **Keputusan Perubahan Entitas Domain (`notes` $\rightarrow$ `penyimpanan_data_batik`)**:
   - Mengubah nama entitas dari template umum *notes* menjadi **`penyimpanan_data_batik`**. Keputusan ini menyelaraskan kode dengan nama database yang sudah ditentukan di `.env` (`data_penjualan_batik_deden`).
2. **Keputusan Pembaharuan File Migrasi**:
   - Mengganti migrasi lama (*create-table-notes*) dengan migrasi resmi baru: **`create-table-penyimpanan-data-batik`**.
3. **Keputusan Penyesuaian Layer Data / Model**:
   - Mengubah berkas model dari `src/notes.js` menjadi **`src/penyimpanan_data_batik.js`** agar konsisten dengan entitas tabel database.
4. **Keputusan Konfigurasi Script & Otomasi Migrasi**:
   - Mengaktifkan script `"migrate": "node-pg-migrate"` di `package.json` yang secara otomatis mengelola file migrasi di folder standar **`migrations/`**.
5. **Keputusan Standarisasi Format ES Module**:
   - File migrasi menggunakan format modern `export const up = (pgm) => { ... }` dan `export const down = (pgm) => { ... }`, selaras dengan pengaturan `"type": "module"` pada proyek.
6. **Keputusan Connection Pooling & Variabel Lingkungan**:
   - Tetap menggunakan `pg.Pool` pada `src/db.js` dan menjaga seluruh kredensial database terisolasi di dalam file `.env`.

---

## 3. Draf Terakhir

Kondisi dan status terkini dari seluruh berkas di dalam folder proyek:

### A. Berkas Migrasi Baru (`migrations/`)
- **Status:** **Draf Berkas Migrasi Terbaru Berhasil Dibuat**.
- Berkas migrasi aktif saat ini:
  - **`migrations/1795610731857_create-table-penyimpanan-data-batik.js`**
  - Berkas ini siap diisi skema tabel `penyimpanan_data_batik` (misalnya: kolom `id`, `nama_batik`, `motif`, `harga`, `stok`, `created_at`, `updated_at`).

### B. Konfigurasi Package (`package.json`)
- **Status:** **Selesai & Aktif**.
- Script `migrate` telah siap digunakan untuk eksekusi:
  ```json
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "migrate": "node-pg-migrate"
  }
  ```
- Dependensi utama (`express`, `pg`, `node-pg-migrate`, `dotenv`, `joi`) dan dev (`nodemon`) lengkap terpasang.

### C. Layer Data / Model (`src/penyimpanan_data_batik.js`)
- **Status:** **Telah Diselaraskan (0 Byte / Siap Diisi)**.
- Menggantikan `notes.js` sebagai modul khusus untuk mengeksekusi query SQL data batik ke PostgreSQL.

### D. Konfigurasi Server (`src/server.js`)
- **Status:** **Selesai & Berjalan Baik**.
- Express server terkonfigurasi dengan middleware JSON dan listener port dinamis dari `.env`.

### E. Modul Koneksi Database (`src/db.js`)
- **Status:** **Draf Tersedia (Perlu Penyesuaian Sintaks)**.
- Menunggu penyesuaian sintaks import `Pool` dan perbaikan typo pemanggilan method sebelum dihubungkan ke `penyimpanan_data_batik.js`.

### F. Routing & Controller (`src/router.js` & `src/controller.js`)
- **Status:** **Placeholder Tersedia (0 Byte)**.
- Siap diisi endpoint rute dan controller data batik setelah tabel database dimigrasi.

### G. Konfigurasi Lingkungan (`.env` & `.gitignore`)
- **Status:** **Terkonfigurasi & Terlindungi**.
- File `.env` memuat target database `PGDATABASE=data_penjualan_batik_deden` yang otomatis dibaca oleh `node-pg-migrate`.

---

## 4. Rekomendasi Tindakan Berikutnya

1. **Isi Skema Tabel pada File Migrasi**:
   Tuliskan pembuatan tabel pada fungsi `up` di `migrations/1795610731857_create-table-penyimpanan-data-batik.js`:
   ```javascript
   export const up = (pgm) => {
     pgm.createTable('penyimpanan_data_batik', {
       id: {
         type: 'VARCHAR(50)',
         primaryKey: true,
       },
       nama_batik: {
         type: 'TEXT',
         notNull: true,
       },
       motif: {
         type: 'TEXT',
         notNull: true,
       },
       harga: {
         type: 'INTEGER',
         notNull: true,
       },
       stok: {
         type: 'INTEGER',
         notNull: true,
       },
       created_at: {
         type: 'TEXT',
         notNull: true,
       },
       updated_at: {
         type: 'TEXT',
         notNull: true,
       },
     });
   };

   export const down = (pgm) => {
     pgm.dropTable('penyimpanan_data_batik');
   };
   ```
2. **Jalankan Migrasi ke PostgreSQL**:
   ```bash
   npm run migrate up
   ```
3. **Mulai Implementasi Endpoint & Query**:
   Isi logika query di `src/penyimpanan_data_batik.js` dan endpoint di `src/router.js`.
