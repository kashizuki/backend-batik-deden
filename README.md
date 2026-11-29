# Backend Sistem Penjualan & Penyimpanan Data Batik Deden

Dokumentasi resmi untuk proyek backend **Penjualan dan Penyimpanan Data Batik Deden** (Dicoding Backend Project). Proyek ini dibangun menggunakan **Node.js** dengan arsitektur RESTful API berbasis **Express.js** dan terintegrasi dengan database relasional **PostgreSQL**.

---

## 📋 Daftar Isi
1. [Gambaran Umum Proyek](#-gambaran-umum-proyek)
2. [Struktur Direktori & File](#-struktur-direktori--file)
3. [Teknologi & Dependensi](#-teknologi--dependensi)
4. [Konfigurasi Variabel Lingkungan (.env)](#-konfigurasi-variabel-lingkungan-env)
5. [Skema Database & Migrasi](#-skema-database--migrasi)
6. [Panduan Instalasi & Menjalankan Proyek](#-panduan-instalasi--menjalankan-proyek)
7. [Status Pengembangan & Catatan Teknis](#-status-pengembangan--catatan-teknis)
8. [Rencana Pengembangan Selanjutnya (Roadmap)](#-rencana-pengembangan-selanjutnya-roadmap)

---

## 🌟 Gambaran Umum Proyek

Aplikasi backend ini dirancang untuk mengelola inventaris, data pesanan, dan pencatatan transaksi penjualan Batik Deden. Dibangun dengan prinsip modular (*Separation of Concerns* / Arsitektur Berlapis) agar mudah dipelihara (*maintainable*), mudah diuji, dan aman.

Alur data pada sistem ini dirancang sebagai berikut:
```text
Client (HTTP/Postman) ──> Router (Express) ──> Controller (Validasi Joi) ──> Data/Model Layer ──> PostgreSQL Pool
```

---

## 📂 Struktur Direktori & File

Berikut adalah gambaran hierarki berkas di dalam folder backend:

```text
backend/
├── .env                                                # File variabel lingkungan lokal (kredensial DB & server)
├── .gitignore                                          # Konfigurasi pengabaian Git (.env & node_modules)
├── .prod.env                                           # Template variabel lingkungan untuk production
├── package.json                                        # Konfigurasi metadata proyek, script, & dependensi
├── package-lock.json                                   # Lockfile dependensi NPM
├── README.md                                           # Dokumentasi utama proyek
├── catatan pertama.md                                  # Log handover tahap 1: Setup inisialisasi & Express dasar
├── catatan kedua.md                                    # Log handover tahap 2: Keputusan domain batik & db connection
├── catatan ketiga.md                                   # Log handover tahap 3: Migrasi data batik & penyesuaian model
├── setup backend.md                                    # Evaluasi kesesuaian proyek terhadap materi panduan backend
├── migrations/                                         # Direktori script migrasi database (node-pg-migrate)
│   └── 1795610731857_create-table-penyimpanan-data-batik.js # Migrasi tabel pesanan / penyimpanan batik
└── src/                                                # Direktori kode sumber utama aplikasi
    ├── server.js                                       # Entry point aplikasi Express & server listener
    ├── db.js                                           # Konfigurasi koneksi PostgreSQL Pool
    ├── router.js                                       # Definisi rute / endpoint API
    ├── controller.js                                   # Logika bisnis penanganan request & response
    └── penyimpanan_data_batik.js                       # Layer query data / model interaksi database
```

### Rincian Fungsi Setiap Berkas:

| Berkas / Direktori | Status | Deskripsi |
| :--- | :---: | :--- |
| `src/server.js` | Aktif | Menginisialisasi aplikasi Express, memuat konfigurasi dari `.env`, mendaftarkan middleware `express.json()`, dan menjalankan listener port. |
| `src/db.js` | Draf | Mengelola *connection pool* ke database PostgreSQL menggunakan library `pg`. |
| `src/router.js` | Siap Diisi | Mengelompokkan endpoint REST API (GET, POST, PUT, DELETE) menggunakan `express.Router()`. |
| `src/controller.js` | Siap Diisi | Berisi fungsi penanganan request (handler), validasi payload masukan, serta pembuatan respons JSON. |
| `src/penyimpanan_data_batik.js` | Siap Diisi | Menyediakan fungsi-fungsi query SQL mentah ke PostgreSQL (misal: tambah pesanan, ambil semua pesanan, dsb). |
| `migrations/` | Aktif | Berisi berkas migrasi skema tabel menggunakan `node-pg-migrate` agar struktur tabel terkelola dan terdokumentasi rapi. |

---

## 🛠️ Teknologi & Dependensi

Proyek ini menggunakan standar **ES Module** (`"type": "module"` pada `package.json`).

### Dependensi Utama (`dependencies`):
- **[express](https://expressjs.com/) (`^5.3.0`)**: Framework web minimalis untuk Node.js.
- **[pg](https://node-postgres.com/) (`^8.23.1`)**: Klien PostgreSQL resmi untuk Node.js yang mendukung Connection Pooling.
- **[node-pg-migrate](https://salsita.github.io/node-pg-migrate/) (`^9.0.0`)**: Tool database migration untuk Node.js & PostgreSQL.
- **[joi](https://joi.dev/) (`^18.3.2`)**: Validator skema data payload untuk memvalidasi input request.
- **[dotenv](https://github.com/motdotla/dotenv) (`^18.0.10`)**: Memuat variabel lingkungan dari file `.env` ke `process.env`.

### Dependensi Pengembangan (`devDependencies`):
- **[nodemon](https://nodemon.io/) (`^3.1.14`)**: Utilitas pemantau perubahan file untuk merestart server secara otomatis saat masa pengembangan.

---

## ⚙️ Konfigurasi Variabel Lingkungan (.env)

Buat file bernama `.env` di root folder proyek (file ini tidak boleh di-*commit* ke repositori publik):

```env
# Konfigurasi Server
PORT=3000
HOST=localhost

# Konfigurasi PostgreSQL
PGUSER=developer
PGPASSWORD=supersecretpassword
PGHOST=localhost
PGDATABASE=data_penjualan_batik_deden
PGPORT=5432
```

---

## 🗄️ Skema Database & Migrasi

Struktur tabel dikelola melalui berkas migrasi:
`migrations/1795610731857_create-table-penyimpanan-data-batik.js`.

### Skema Tabel: `pesanan`

| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary Key, auto-increment |
| `tanggal` | `DATE` | Tanggal pesanan (NOT NULL) |
| `motif` | `VARCHAR(100)` | Motif kain batik yang dipesan (NOT NULL) |
| `jumlah` | `INTEGER` | Jumlah pesanan (NOT NULL, CHECK: `jumlah > 0`) |
| `asal_pelanggan` | `VARCHAR(100)` | Asal daerah/kota pelanggan (NOT NULL) |
| `created_at` | `TIMESTAMP` | Waktu pencatatan (DEFAULT: `CURRENT_TIMESTAMP`) |

**Indeks:**
- Indeks dibuat pada kolom `tanggal` untuk mengoptimalkan kecepatan pencarian dan pembuatan laporan berbasis periode waktu.

---

## 🚀 Panduan Instalasi & Menjalankan Proyek

### 1. Prasyarat Sistem
- **Node.js**: Versi 18+ atau yang lebih baru.
- **PostgreSQL**: Server PostgreSQL aktif dan database `data_penjualan_batik_deden` telah dibuat.

### 2. Instalasi Dependensi
Jalankan perintah berikut di terminal root proyek:
```bash
npm install
```

### 3. Eksekusi Migrasi Database
Jalankan migrasi untuk membuat tabel `pesanan` di PostgreSQL:
```bash
npm run migrate up
```
*Catatan: Untuk membatalkan (rollback) migrasi:*
```bash
npm run migrate down
```

### 4. Menjalankan Server

- **Mode Pengembangan (Hot Reload dengan Nodemon):**
  ```bash
  npm run dev
  ```
- **Mode Produksi:**
  ```bash
  npm start
  ```
Server akan aktif di: `http://localhost:3000`.

---

## 🔍 Status Pengembangan & Catatan Teknis

Saat ini proyek berada di tahap **fondasi arsitektur dan skema database**. Sebelum menguji server secara menyeluruh, perhatikan catatan teknis berikut:

1. **Perbaikan Sintaks pada `src/db.js`:**
   Pada draf awal `src/db.js`, terdapat beberapa kesalahan pengetikan (*typo*) yang perlu diselaraskan:
   - Ganti `const { Pool } = PG;` menjadi `import pg from 'pg'; const { Pool } = pg;` atau langsung `import { Pool } from 'pg';`.
   - Ganti typo `pool.connent()` menjadi `pool.connect()`.
   - Ganti typo `err.messasge` menjadi `err.message`.
   - Tambahkan `export default pool;` agar instance pool dapat digunakan oleh layer model/query.

2. **File Layer yang Masih Kosong (0 Byte):**
   - `src/router.js`
   - `src/controller.js`
   - `src/penyimpanan_data_batik.js`

---

## 🎯 Rencana Pengembangan Selanjutnya (Roadmap)

- [ ] **Langkah 1**: Perbaiki modul koneksi database di [src/db.js](src/db.js) dan uji koneksi ke PostgreSQL.
- [ ] **Langkah 2**: Jalankan `npm run migrate up` untuk membuat tabel `pesanan`.
- [ ] **Langkah 3**: Buat skema validasi Joi untuk request body pesanan batik (tanggal, motif, jumlah, asal pelanggan).
- [ ] **Langkah 4**: Tulis query SQL di [src/penyimpanan_data_batik.js](src/penyimpanan_data_batik.js) (`INSERT`, `SELECT`, `UPDATE`, `DELETE`).
- [ ] **Langkah 5**: Buat handler fungsi di [src/controller.js](src/controller.js).
- [ ] **Langkah 6**: Sambungkan rute API di [src/router.js](src/router.js) ke [src/server.js](src/server.js) menggunakan prefix rute (misal: `/api/pesanan` atau `/batik`).
