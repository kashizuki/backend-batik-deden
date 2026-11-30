# Backend Sistem Penjualan & Penyimpanan Data Batik Deden

Dokumentasi resmi untuk proyek backend **Penjualan dan Penyimpanan Data Batik Deden** (Dicoding Backend Project). Proyek ini dibangun menggunakan **Node.js** dengan arsitektur RESTful API berbasis **Express.js** dan terintegrasi dengan database relasional **PostgreSQL**.

---

## 📋 Daftar Isi
1. [Gambaran Umum Proyek](#-gambaran-umum-proyek)
2. [Struktur Direktori & File](#-struktur-direktori--file)
3. [Teknologi & Dependensi](#-teknologi--dependensi)
4. [Konfigurasi Variabel Lingkungan (.env)](#-konfigurasi-variabel-lingkungan-env)
5. [Skema Database & Migrasi](#-skema-database--migrasi)
6. [Referensi API Endpoint](#-referensi-api-endpoint)
7. [Panduan Instalasi & Menjalankan Proyek](#-panduan-instalasi--menjalankan-proyek)
8. [Alur Data & Arsitektur](#-alur-data--arsitektur)

---

## 🌟 Gambaran Umum Proyek

Aplikasi backend ini dirancang untuk mengelola data pesanan dan pencatatan transaksi penjualan **Batik Deden**. Dibangun dengan prinsip modular (*Separation of Concerns* / Arsitektur Berlapis) agar mudah dipelihara (*maintainable*), mudah diuji, dan aman.

Fitur utama yang sudah diimplementasikan:
- ✅ **Autentikasi admin** via JWT (login/logout) dengan token HttpOnly Cookie
- ✅ **Tambah pesanan** tunggal dengan validasi ketat via Joi
- ✅ **Ubah pesanan** berdasarkan ID
- ✅ **Impor massal pesanan** dari file Excel (`.xlsx`, `.xls`) atau CSV
- ✅ **Guard route** berbasis JWT — semua endpoint pesanan terproteksi
- ✅ **Global error handler** untuk format respons yang konsisten

---

## 📂 Struktur Direktori & File

```text
backend-batik-deden/
├── .env                                    # Variabel lingkungan lokal (tidak di-commit)
├── .env.example                            # Template variabel lingkungan
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── migrations/
│   ├── 1795610731857_create-table-data-penjualan-batik-deden.js  # Migrasi tabel pesanan
│   └── 1796021601178_create-table-users.js                       # Migrasi tabel users (admin)
├── prd/                                    # Dokumen PRD & catatan pengembangan
└── src/
    ├── server.js                           # Entry point: inisialisasi Express & middleware global
    ├── validator.js                        # Skema validasi Joi untuk pesanan
    ├── penyimpanan_data_batik.js           # Layer query SQL (INSERT, UPDATE, Bulk INSERT)
    ├── config/
    │   └── db.js                           # Konfigurasi PostgreSQL Connection Pool
    ├── routes/
    │   └── router.js                       # Definisi semua endpoint API
    ├── controllers/
    │   ├── pesananController.js            # Handler request/response pesanan
    │   └── authController.js              # Handler request/response autentikasi
    ├── services/
    │   ├── pesananService.js               # Logika bisnis pesanan (parsing, validasi, orkestrasi)
    │   └── authService.js                 # Logika bisnis auth (bcrypt, JWT signing)
    ├── middlewares/
    │   ├── verifikasiToken.js             # Guard JWT: membaca Cookie / Bearer token
    │   ├── validasiLogin.js               # Validasi Joi untuk body request login
    │   ├── validasiPesanan.js             # Validasi Joi untuk body request pesanan
    │   └── validasiTipeFile.js            # Validasi ekstensi file unggahan (.xlsx/.xls/.csv)
    └── validators/
        └── authValidator.js               # Skema Joi untuk data login
```

### Rincian Fungsi Setiap Berkas:

| Berkas / Direktori | Status | Deskripsi |
| :--- | :---: | :--- |
| `src/server.js` | ✅ Aktif | Menginisialisasi Express, memuat `dotenv`, mendaftarkan `express.json()`, `cookie-parser`, router `/api/v1`, dan global error handler. |
| `src/config/db.js` | ✅ Aktif | Mengelola *connection pool* PostgreSQL (`pg`) dan melaporkan status koneksi ke konsol. |
| `src/routes/router.js` | ✅ Aktif | Mendefinisikan semua endpoint REST API, menyambungkan middleware dan controller. |
| `src/controllers/authController.js` | ✅ Aktif | Handler login (mengembalikan JWT di cookie & body) dan logout (menghapus cookie). |
| `src/controllers/pesananController.js` | ✅ Aktif | Handler tambah pesanan tunggal, ubah pesanan, dan impor massal dari file. |
| `src/services/authService.js` | ✅ Aktif | Memverifikasi kredensial via bcrypt dan membuat JWT dengan `jsonwebtoken`. |
| `src/services/pesananService.js` | ✅ Aktif | Parsing Excel/CSV via `xlsx`, validasi per baris, dan orkestrasi bulk insert. |
| `src/penyimpanan_data_batik.js` | ✅ Aktif | Menyediakan fungsi query SQL: `tambahPesanan`, `ubahPesanan`, `tambahPesananMassal`. |
| `src/validator.js` | ✅ Aktif | Skema Joi `skemaPesanan` dengan aturan format tanggal, panjang teks, dan angka positif. |
| `src/validators/authValidator.js` | ✅ Aktif | Skema Joi `skemaLogin` untuk validasi email dan password. |
| `src/middlewares/verifikasiToken.js` | ✅ Aktif | Membaca JWT dari cookie `token` atau header `Authorization: Bearer`. |
| `src/middlewares/validasiLogin.js` | ✅ Aktif | Memvalidasi body login, menyimpan hasil di `req.dataLogin`. |
| `src/middlewares/validasiPesanan.js` | ✅ Aktif | Memvalidasi body pesanan, menyimpan hasil di `req.dataPesanan`. |
| `src/middlewares/validasiTipeFile.js` | ✅ Aktif | Memeriksa ekstensi file unggahan; hanya `.xlsx`, `.xls`, `.csv` yang diizinkan. |
| `migrations/` | ✅ Aktif | Berisi 2 migrasi: tabel `pesanan` dan tabel `users`. |

---

## 🛠️ Teknologi & Dependensi

Proyek ini menggunakan standar **ES Module** (`"type": "module"` pada `package.json`).

### Dependensi Utama (`dependencies`):
| Package | Versi | Fungsi |
| :--- | :--- | :--- |
| [express](https://expressjs.com/) | `^5.3.0` | Framework web minimalis untuk Node.js |
| [pg](https://node-postgres.com/) | `^8.23.1` | Klien PostgreSQL resmi dengan Connection Pooling |
| [node-pg-migrate](https://salsita.github.io/node-pg-migrate/) | `^9.0.0` | Tool manajemen migrasi database |
| [joi](https://joi.dev/) | `^18.3.2` | Validator skema data payload request |
| [dotenv](https://github.com/motdotla/dotenv) | `^18.0.10` | Memuat variabel lingkungan dari `.env` |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js) | `^6.0.0` | Hashing & verifikasi password admin |
| [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) | `^9.0.3` | Pembuatan & verifikasi JWT |
| [cookie-parser](https://github.com/expressjs/cookie-parser) | `^1.4.7` | Parsing cookie dari request HTTP |
| [multer](https://github.com/expressjs/multer) | `^2.5.0` | Penanganan unggahan file multipart/form-data |
| [xlsx](https://sheetjs.com/) | `^0.18.5` | Parsing file Excel (.xlsx, .xls) dan CSV |

### Dependensi Pengembangan (`devDependencies`):
| Package | Versi | Fungsi |
| :--- | :--- | :--- |
| [nodemon](https://nodemon.io/) | `^3.1.14` | Auto-restart server saat file berubah (mode dev) |

---

## ⚙️ Konfigurasi Variabel Lingkungan (.env)

Buat file `.env` di root proyek (jangan di-*commit* ke repositori publik):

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

# Konfigurasi JWT
JWT_SECRET=rahasia_sangat_panjang_dan_aman
JWT_EXPIRES_IN=8h

# Mode Lingkungan
NODE_ENV=development
```

> [!IMPORTANT]
> `JWT_SECRET` harus berupa string acak yang panjang dan tidak mudah ditebak. Jangan gunakan nilai contoh di atas pada production.

---

## 🗄️ Skema Database & Migrasi

Struktur tabel dikelola melalui dua berkas migrasi di folder `migrations/`.

### Tabel: `pesanan`
> Migrasi: `1795610731857_create-table-data-penjualan-batik-deden.js`

| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary Key, auto-increment |
| `tanggal` | `DATE` | Tanggal pesanan (NOT NULL) |
| `motif` | `VARCHAR(100)` | Motif kain batik yang dipesan (NOT NULL) |
| `jumlah` | `INTEGER` | Jumlah pesanan (NOT NULL, CHECK: `jumlah > 0`) |
| `asal_pelanggan` | `VARCHAR(100)` | Asal daerah/kota pelanggan (NOT NULL) |
| `created_at` | `TIMESTAMP` | Waktu pencatatan (DEFAULT: `CURRENT_TIMESTAMP`) |

**Indeks:** Kolom `tanggal` diindeks untuk mengoptimalkan pencarian berbasis periode waktu.

### Tabel: `users`
> Migrasi: `1796021601178_create-table-users.js`

| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary Key, auto-increment |
| `email` | `VARCHAR(100)` | Email login admin (NOT NULL, UNIQUE) |
| `password_hash` | `VARCHAR(255)` | Hash password bcrypt (NOT NULL) |
| `created_at` | `TIMESTAMP` | Waktu pembuatan akun (DEFAULT: `CURRENT_TIMESTAMP`) |

> [!NOTE]
> Tabel `users` tidak memiliki endpoint registrasi publik. Akun admin harus dibuat langsung via SQL atau skrip seed terpisah.

---

## 📡 Referensi API Endpoint

Base URL: `http://localhost:3000/api/v1`

### 🔐 Autentikasi

| Method | Endpoint | Auth | Deskripsi |
| :---: | :--- | :---: | :--- |
| `POST` | `/auth/login` | ❌ | Login admin, mengembalikan JWT di cookie & body |
| `POST` | `/auth/logout` | ❌ | Logout admin, menghapus cookie token |

#### `POST /auth/login`
**Request Body:**
```json
{
  "email": "admin@batikdeden.com",
  "password": "passwordanda"
}
```
**Response sukses (`200`):**
```json
{
  "status": "berhasil",
  "pesan": "Login berhasil.",
  "token": "<JWT_TOKEN>"
}
```

---

### 📦 Pesanan

Semua endpoint pesanan memerlukan autentikasi. Kirim token lewat:
- Cookie `token` (otomatis setelah login via browser), atau
- Header `Authorization: Bearer <TOKEN>`

| Method | Endpoint | Auth | Deskripsi |
| :---: | :--- | :---: | :--- |
| `POST` | `/pesanan` | ✅ | Tambah satu pesanan baru |
| `PUT` | `/pesanan/:id` | ✅ | Ubah pesanan berdasarkan ID |
| `POST` | `/pesanan/impor` | ✅ | Impor massal dari file Excel/CSV |

#### `POST /pesanan` & `PUT /pesanan/:id`
**Request Body:**
```json
{
  "tanggal": "2024-08-17",
  "motif": "Parang Rusak",
  "jumlah": 10,
  "asal_pelanggan": "Yogyakarta"
}
```

| Field | Tipe | Aturan Validasi |
| :--- | :--- | :--- |
| `tanggal` | `string` | Format `YYYY-MM-DD`, tidak boleh tanggal masa depan, wajib diisi |
| `motif` | `string` | Min 2, maks 100 karakter, wajib diisi |
| `jumlah` | `integer` | Min 1 (tidak boleh 0 atau negatif), wajib diisi |
| `asal_pelanggan` | `string` | Min 2, maks 100 karakter, wajib diisi |

**Response tambah berhasil (`201`):**
```json
{
  "status": "berhasil",
  "pesan": "Pesanan berhasil ditambahkan.",
  "data": { "id": 1, "tanggal": "2024-08-17", "motif": "Parang Rusak", "jumlah": 10, "asal_pelanggan": "Yogyakarta", "created_at": "..." }
}
```

#### `POST /pesanan/impor`
**Request:** `multipart/form-data` dengan field `file` berisi file `.xlsx`, `.xls`, atau `.csv`.

Header kolom spreadsheet yang dibutuhkan: `tanggal`, `motif`, `jumlah`, `asal_pelanggan`.

**Response (`207 Multi-Status`):**
```json
{
  "status": "selesai",
  "ringkasan": {
    "total_diproses": 50,
    "berhasil_disimpan": 48,
    "gagal": 2
  },
  "detail_gagal": [
    {
      "baris": 5,
      "kesalahan": [{ "kolom": "jumlah", "pesan": "\"jumlah\" harus berupa angka." }]
    }
  ]
}
```

---

## 🚀 Panduan Instalasi & Menjalankan Proyek

### 1. Prasyarat Sistem
- **Node.js**: Versi 18+ atau lebih baru
- **PostgreSQL**: Server aktif dan database `data_penjualan_batik_deden` sudah dibuat

### 2. Clone & Install Dependensi
```bash
git clone <url-repositori>
cd backend-batik-deden
npm install
```

### 3. Konfigurasi Variabel Lingkungan
```bash
cp .env.example .env
# Edit .env sesuai kredensial lokal Anda
```

### 4. Jalankan Migrasi Database
```bash
# Buat tabel pesanan dan users
npm run migrate up

# Untuk rollback (undo) migrasi terakhir:
npm run migrate down
```

### 5. Jalankan Server

| Mode | Perintah | Keterangan |
| :--- | :--- | :--- |
| Development | `npm run dev` | Hot reload dengan Nodemon |
| Production | `npm start` | Jalankan langsung dengan Node |

Server aktif di: `http://localhost:3000`

---

## 🏗️ Alur Data & Arsitektur

```text
Client (HTTP / Postman / Browser)
        │
        ▼
  Express Router (/api/v1)
        │
        ├─── [Middleware] verifikasiToken  →  Cek JWT (Cookie / Bearer)
        ├─── [Middleware] validasiLogin    →  Validasi Joi body login
        ├─── [Middleware] validasiPesanan  →  Validasi Joi body pesanan
        └─── [Middleware] validasiTipeFile →  Cek ekstensi file unggahan
        │
        ▼
  Controller (authController / pesananController)
        │
        ▼
  Service (authService / pesananService)
        │   - bcrypt verify password
        │   - JWT sign / verify
        │   - Parsing XLSX / CSV
        │   - Validasi per baris (impor)
        ▼
  Data Layer (penyimpanan_data_batik.js)
        │   - tambahPesanan (INSERT)
        │   - ubahPesanan (UPDATE)
        │   - tambahPesananMassal (Bulk INSERT)
        ▼
  PostgreSQL (via pg Pool)
```
