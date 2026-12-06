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
- ✅ **Dokumentasi interaktif** (Swagger UI) tersedia di `/api-docs`
- ✅ **Daftar & filter pesanan** (`GET /pesanan`) berdasarkan `q`, `motif`, `asal`/`asal_pelanggan`, rentang tanggal (`from`/`to`), dan paginasi opsional (`page`, `perPage`)
- ✅ **Tambah pesanan** tunggal dengan validasi ketat via Joi
- ✅ **Ubah pesanan** berdasarkan ID
- ✅ **Hapus pesanan** permanen berdasarkan ID dengan validasi parameter ID
- ✅ **Impor massal pesanan** dari file Excel (`.xlsx`, `.xls`) atau CSV
- ✅ **Guard route** berbasis JWT — semua endpoint pesanan terproteksi
- ✅ **Global error handler** untuk format respons yang konsisten
- ✅ **Custom exception** (`ClientError`, `BadRequestError`, `AuthenticationError`, `NotFoundError`, `ConflictError`, `TooManyRequestsError`) berbasis `statusCode` yang diteruskan ke global error handler via `next(err)`
- ✅ **Pembatasan percobaan login gagal** — maks 5 kali per 15 menit per IP (`batasLoginGagal`), login sukses tidak dihitung
- ✅ **CORS** dikonfigurasi via `cors` untuk membatasi origin yang diizinkan mengakses API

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
│   ├── 1796021601178_create-table-users.js                       # Migrasi tabel users (admin)
│   ├── 1796461930646_add-email-to-users.js                       # Migrasi tambah kolom email ke users
│   └── 1796461930647_create-table-reset-sandi.js                 # Migrasi tabel reset_sandi
└── src/
    ├── server.js                           # Entry point: inisialisasi Express & middleware global
    ├── swagger.js                          # Definisi OpenAPI (Swagger UI di /api-docs)
    ├── validator.js                        # Skema validasi Joi untuk pesanan
    ├── penyimpanan_data_batik.js           # Layer query SQL (pesanan, user, & token reset sandi)
    ├── config/
    │   ├── db.js                           # Konfigurasi PostgreSQL Connection Pool
    │   └── email.js                        # Konfigurasi transport SMTP (nodemailer)
    ├── routes/
    │   └── router.js                       # Definisi semua endpoint API
    ├── controllers/
    │   ├── pesananController.js            # Handler request/response pesanan
    │   └── authController.js               # Handler request/response autentikasi & reset sandi
    ├── services/
    │   ├── pesananService.js               # Logika bisnis pesanan (parsing, validasi, orkestrasi)
    │   ├── authService.js                  # Logika bisnis auth (bcrypt, JWT, lupa/reset sandi)
    │   └── emailService.js                 # Layanan pengiriman email tautan atur ulang sandi
    ├── middlewares/
    │   ├── verifikasiToken.js              # Guard JWT: membaca Cookie / Bearer token
    │   ├── validasiLogin.js                # Validasi Joi untuk body request login
    │   ├── batasLoginGagal.js              # Rate limit login gagal: maks 5x per 15 menit per IP
    │   ├── validasiLupaSandi.js            # Validasi Joi untuk body request lupa sandi
    │   ├── validasiAturUlangSandi.js       # Validasi Joi untuk body request atur ulang sandi
    │   ├── batasiPermintaanLupaSandi.js    # Rate limit permintaan lupa sandi per email & per IP
    │   ├── validasiPesanan.js              # Validasi Joi untuk body request pesanan
    │   ├── validasiQueryPesanan.js         # Validasi query filter & paginasi GET /pesanan
    │   ├── validasiId.js                   # Validasi parameter :id (bilangan bulat positif)
    │   └── validasiTipeFile.js             # Validasi ekstensi file unggahan (.xlsx/.xls/.csv)
    ├── exceptions/
    │   ├── ClientError.js                  # Base class error 4xx (membawa statusCode)
    │   ├── AuthenticationError.js          # Error 401 (kredensial salah / token invalid)
    │   ├── BadRequestError.js              # Error 400 (request / file tidak valid)
    │   ├── ConflictError.js                # Error 409 (data bertentangan / sudah ada)
    │   ├── NotFoundError.js                # Error 404 (resource tidak ditemukan)
    │   └── TooManyRequestsError.js         # Error 429 (rate limit terlampaui, membawa retryAfter)
    └── validators/
        └── authValidator.js                # Skema Joi untuk login, lupa sandi, & atur ulang sandi
```

### Rincian Fungsi Setiap Berkas:

| Berkas / Direktori | Status | Deskripsi |
| :--- | :---: | :--- |
| `src/server.js` | ✅ Aktif | Memvalidasi variabel lingkungan wajib saat startup (exit jika kosong), menginisialisasi Express, memuat `dotenv`, mendaftarkan `express.json()`, `cookie-parser`, Swagger UI di `/api-docs`, router `/api/v1`, handler 404, dan global error handler (termasuk deteksi error PostgreSQL 503/400). |
| `src/swagger.js` | ✅ Aktif | Mendefinisikan dokumen OpenAPI 3.0 untuk seluruh endpoint API; dirender oleh Swagger UI di `/api-docs`. |
| `src/config/db.js` | ✅ Aktif | Mengelola *connection pool* PostgreSQL (`pg`) dan melaporkan status koneksi ke konsol. |
| `src/config/email.js` | ✅ Aktif | Mengonfigurasi transport SMTP (`nodemailer`) untuk pengiriman email. |
| `src/routes/router.js` | ✅ Aktif | Mendefinisikan semua endpoint REST API, menyambungkan middleware dan controller. |
| `src/controllers/authController.js` | ✅ Aktif | Handler login, logout, lupa kata sandi, dan atur ulang kata sandi. |
| `src/controllers/pesananController.js` | ✅ Aktif | Handler tambah pesanan tunggal, ubah pesanan, hapus pesanan, dan impor massal dari file. |
| `src/services/authService.js` | ✅ Aktif | Memverifikasi kredensial via bcrypt, membuat JWT, serta orkestrasi lupa & atur ulang kata sandi. |
| `src/services/emailService.js` | ✅ Aktif | Mengirim email berisi tautan atur ulang kata sandi melalui SMTP. |
| `src/services/pesananService.js` | ✅ Aktif | Parsing Excel/CSV via `xlsx`, validasi per baris, orkestrasi bulk insert, serta hapus pesanan. |
| `src/penyimpanan_data_batik.js` | ✅ Aktif | Menyediakan fungsi query SQL untuk tabel `pesanan`, `users`, dan `reset_sandi`. |
| `src/validator.js` | ✅ Aktif | Skema Joi `skemaPesanan` dengan aturan format tanggal, panjang teks, dan angka positif. |
| `src/validators/authValidator.js` | ✅ Aktif | Skema Joi `skemaLogin`, `skemaLupaSandi`, dan `skemaAturUlangSandi`. |
| `src/middlewares/verifikasiToken.js` | ✅ Aktif | Membaca JWT dari cookie `token` atau header `Authorization: Bearer`. |
| `src/middlewares/validasiLogin.js` | ✅ Aktif | Memvalidasi body login, menyimpan hasil di `req.dataLogin`. |
| `src/middlewares/batasLoginGagal.js` | ✅ Aktif | Membatasi percobaan login gagal maks 5 kali per 15 menit per IP (`skipSuccessfulRequests: true`); mengembalikan `429` beserta `retryAfter` saat limit terlampaui. |
| `src/middlewares/validasiLupaSandi.js` | ✅ Aktif | Memvalidasi body lupa kata sandi, menyimpan hasil di `req.dataLupaSandi`. |
| `src/middlewares/validasiAturUlangSandi.js` | ✅ Aktif | Memvalidasi body atur ulang kata sandi, menyimpan hasil di `req.dataAturUlangSandi`. |
| `src/middlewares/batasiPermintaanLupaSandi.js` | ✅ Aktif | Membatasi permintaan lupa kata sandi per email (maks 3/15 menit) dan per IP (maks 10/15 menit). |
| `src/middlewares/validasiPesanan.js` | ✅ Aktif | Memvalidasi body pesanan, menyimpan hasil di `req.dataPesanan`. |
| `src/middlewares/validasiQueryPesanan.js` | ✅ Aktif | Memvalidasi query filter & paginasi `GET /pesanan`, menyimpan hasil di `req.queryPesanan`. |
| `src/middlewares/validasiId.js` | ✅ Aktif | Memvalidasi parameter `:id` agar berupa bilangan bulat positif, menyimpan di `req.idPesanan`. |
| `src/middlewares/validasiTipeFile.js` | ✅ Aktif | Memeriksa ekstensi file unggahan; hanya `.xlsx`, `.xls`, `.csv` yang diizinkan (mengembalikan `415` jika tidak didukung). |
| `src/exceptions/ClientError.js` | ✅ Aktif | Base class error 4xx — semua custom exception extend class ini dan membawa `statusCode`. |
| `src/exceptions/AuthenticationError.js` | ✅ Aktif | Error HTTP `401`; dilempar saat username/password salah atau token tidak valid. |
| `src/exceptions/BadRequestError.js` | ✅ Aktif | Error HTTP `400`; dilempar saat format file tidak bisa dibaca, kolom wajib hilang, atau token reset invalid. |
| `src/exceptions/ConflictError.js` | ✅ Aktif | Error HTTP `409`; dilempar saat data yang akan ditambahkan atau diubah sudah ada / bertentangan di database. |
| `src/exceptions/NotFoundError.js` | ✅ Aktif | Error HTTP `404`; dilempar saat pesanan yang dicari tidak ada di database. |
| `src/exceptions/TooManyRequestsError.js` | ✅ Aktif | Error HTTP `429`; dilempar saat batas permintaan terlampaui, membawa `retryAfter`. |
| `migrations/` | ✅ Aktif | Berisi 4 migrasi: tabel `pesanan`, tabel `users`, kolom `email` di `users`, dan tabel `reset_sandi`. |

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
| [cors](https://github.com/expressjs/cors) | `^2.8.6` | Mengatur header CORS untuk membatasi origin yang diizinkan mengakses API |
| [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) | `^8.7.5` | Pembatasan jumlah request per IP dalam rentang waktu tertentu |
| [multer](https://github.com/expressjs/multer) | `^2.5.0` | Penanganan unggahan file multipart/form-data |
| [nodemailer](https://nodemailer.com/) | `^10.6.3` | Pengiriman email via SMTP (tautan atur ulang kata sandi) |
| [xlsx](https://sheetjs.com/) | `^0.18.5` | Parsing file Excel (.xlsx, .xls) dan CSV |
| [swagger-ui-express](https://github.com/scottie1984/swagger-ui-express) | `^5.0.1` | Menyajikan dokumentasi interaktif Swagger UI di `/api-docs` |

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

# Konfigurasi Email (SMTP) & Atur Ulang Kata Sandi
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=587
SMTP_USER=username_smtp_anda
SMTP_PASS=password_smtp_anda
EMAIL_FROM="Batik Deden <no-reply@batikdeden.local>"
FRONTEND_URL=http://localhost:5173
RESET_TOKEN_EXPIRES_MINUTES=30
```

> [!IMPORTANT]
> `JWT_SECRET` harus berupa string acak yang panjang dan tidak mudah ditebak. Jangan gunakan nilai contoh di atas pada production.

> [!WARNING]
> Saat startup, `src/server.js` memeriksa variabel wajib `JWT_SECRET`, `PGUSER`, `PGPASSWORD`, `PGHOST`, `PGDATABASE`, `PGPORT`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `FRONTEND_URL`, dan `RESET_TOKEN_EXPIRES_MINUTES`. Jika ada yang kosong, server langsung berhenti (`process.exit(1)`) sebelum mendengarkan port. Cookie login berumur 8 jam (HttpOnly, `SameSite=Strict`, `Secure` di production).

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
| `created_at` | `DATE` | Tanggal pencatatan (`YYYY-MM-DD`, DEFAULT: `CURRENT_DATE`) |

**Indeks:** Kolom `tanggal` diindeks untuk mengoptimalkan pencarian berbasis periode waktu.

### Tabel: `users`
> Migrasi: `1796021601178_create-table-users.js` & `1796461930646_add-email-to-users.js`

| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary Key, auto-increment |
| `username` | `VARCHAR(100)` | Username login admin (NOT NULL, UNIQUE) |
| `email` | `VARCHAR(255)` | Email admin untuk reset kata sandi (nullable, UNIQUE) |
| `password_hash` | `VARCHAR(255)` | Hash password bcrypt (NOT NULL) |
| `created_at` | `DATE` | Tanggal pembuatan akun (`YYYY-MM-DD`, DEFAULT: `CURRENT_DATE`) |

> [!NOTE]
> Tabel `users` tidak memiliki endpoint registrasi publik. Akun admin (termasuk kolom `email`) harus dibuat/diisi langsung via SQL atau skrip seed terpisah.

### Tabel: `reset_sandi`
> Migrasi: `1796461930647_create-table-reset-sandi.js`

| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary Key, auto-increment |
| `user_id` | `INTEGER` | Foreign Key ke `users(id)` (`ON DELETE CASCADE`) |
| `token_hash` | `VARCHAR(64)` | Hash SHA-256 dari token reset (NOT NULL) |
| `expires_at` | `TIMESTAMPTZ` | Waktu kedaluwarsa token (NOT NULL) |
| `used_at` | `TIMESTAMPTZ` | Waktu token dipakai/dihanguskan (nullable) |
| `created_at` | `TIMESTAMPTZ` | Waktu pembuatan baris (NOT NULL, DEFAULT: `NOW()`) |

**Indeks:** Kolom `token_hash` dan `user_id` diindeks untuk mempercepat pencarian dan invalidasi token.

---

## 📡 Referensi API Endpoint

Base URL: `http://localhost:3000/api/v1`

> **Dokumentasi Interaktif (Swagger UI):** `http://localhost:3000/api-docs`

### 🔐 Autentikasi

| Method | Endpoint | Auth | Deskripsi |
| :---: | :--- | :---: | :--- |
| `POST` | `/auth/login` | ❌ | Login admin, mengembalikan JWT di cookie & body |
| `POST` | `/auth/logout` | ❌ | Logout admin, menghapus cookie token |
| `POST` | `/auth/lupa-sandi` | ❌ | Mengirim tautan atur ulang kata sandi via email |
| `POST` | `/auth/atur-ulang-sandi` | ❌ | Mengatur ulang kata sandi menggunakan token reset |

#### `POST /auth/login`
**Request Body:**
```json
{
  "username": "adminbatik",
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

#### `POST /auth/lupa-sandi`
**Request Body:**
```json
{
  "email": "admin@batikdeden.com"
}
```
**Response sukses (`200`, identik baik email terdaftar maupun tidak):**
```json
{
  "status": "berhasil",
  "pesan": "Jika email terdaftar, tautan atur ulang kata sandi telah dikirim ke email Anda."
}
```
**Response rate limit (`429`):**
```json
{
  "status": "gagal",
  "pesan": "Terlalu banyak permintaan atur ulang kata sandi. Silakan coba lagi nanti.",
  "retryAfter": 900
}
```

#### `POST /auth/atur-ulang-sandi`
**Request Body:**
```json
{
  "token": "<TOKEN_RESET_DARI_EMAIL>",
  "password": "SandiBaru123!"
}
```
**Response sukses (`200`):**
```json
{
  "status": "berhasil",
  "pesan": "Kata sandi berhasil diperbarui. Silakan login kembali."
}
```

---

### 📦 Pesanan

Semua endpoint pesanan memerlukan autentikasi (`verifikasiToken` dijalankan **sebelum** validasi body/ID). Kirim token lewat:
- Cookie `token` (otomatis setelah login via browser), atau
- Header `Authorization: Bearer <TOKEN>` (di Postman: tab **Authorization → Bearer Token**, atau isi header manual `Authorization: Bearer <TOKEN>`). Jika token kedaluwarsa, frontend harus mengarahkan admin kembali ke halaman login saat menerima status `401`.

| Method | Endpoint | Auth | Deskripsi |
| :---: | :--- | :---: | :--- |
| `GET` | `/pesanan` | ✅ | Ambil daftar pesanan dengan filter & paginasi opsional |
| `POST` | `/pesanan` | ✅ | Tambah satu pesanan baru |
| `PUT` | `/pesanan/:id` | ✅ | Ubah pesanan berdasarkan ID |
| `DELETE` | `/pesanan/:id` | ✅ | Hapus pesanan permanen berdasarkan ID |
| `POST` | `/pesanan/impor` | ✅ | Impor massal dari file Excel/CSV |

#### `GET /pesanan`
Mengambil daftar pesanan yang sudah disimpan. Semua query parameter bersifat opsional dan digabungkan secara logis (`AND`), diurutkan dari tanggal terbaru (`ORDER BY tanggal DESC, id DESC`).

**Query Parameter:**
| Parameter | Tipe | Aturan Validasi |
| :--- | :--- | :--- |
| `q` | `string` | Opsional, maks 100 karakter; mencari pada `motif` atau `asal_pelanggan` (case-insensitive) |
| `motif` | `string` | Opsional, maks 100 karakter; filter `motif` (case-insensitive) |
| `asal` / `asal_pelanggan` | `string` | Opsional, maks 100 karakter; filter `asal_pelanggan` (case-insensitive) |
| `from` | `string` | Opsional, format `YYYY-MM-DD`, tanggal kalender valid |
| `to` | `string` | Opsional, format `YYYY-MM-DD`, tanggal kalender valid, harus `>= from` |
| `page` | `integer` | Opsional, bilangan bulat `>= 1` |
| `perPage` | `integer` | Opsional, bilangan bulat `1..100` (default `10` jika `page` diisi) |

**Response berhasil (`200`, tanpa paginasi):**
```json
{
  "items": [
    {
      "id": 1,
      "tanggal": "2026-12-02",
      "motif": "Kawung",
      "jumlah": 10,
      "asal_pelanggan": "Solo",
      "created_at": "2026-12-02"
    }
  ],
  "total": 1
}
```

**Response berhasil (`200`, dengan paginasi `page=1&perPage=10`):**
```json
{
  "items": [],
  "page": 1,
  "perPage": 10,
  "total": 0
}
```

**Response error validasi (`400`):**
```json
{
  "message": "Parameter pencarian pesanan tidak valid.",
  "errors": {
    "from": "Tanggal awal (from) tidak boleh lebih besar dari tanggal akhir (to)."
  }
}
```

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
| `tanggal` | `string` | Format `YYYY-MM-DD`, tanggal kalender valid (mis. `2024-02-30` ditolak), tidak boleh tanggal masa depan, wajib diisi |
| `motif` | `string` | Min 2, maks 100 karakter, wajib diisi |
| `jumlah` | `integer` | Min 1, maks `2147483647` (tidak boleh 0, negatif, atau desimal), wajib diisi. String numerik seperti `"5"` dikonversi menjadi `5` oleh Joi |
| `asal_pelanggan` | `string` | Min 2, maks 100 karakter, wajib diisi |

**Response tambah berhasil (`201`):**
```json
{
  "status": "berhasil",
  "pesan": "Pesanan berhasil ditambahkan.",
  "data": { "id": 1, "tanggal": "2024-08-17", "motif": "Parang Rusak", "jumlah": 10, "asal_pelanggan": "Yogyakarta", "created_at": "2024-08-17" }
}
```

#### `DELETE /pesanan/:id`
Menghapus satu pesanan secara permanen (*hard delete*) berdasarkan ID, tanpa request body.

**Response berhasil (`200`):**
```json
{
  "status": "berhasil",
  "pesan": "Pesanan berhasil dihapus.",
  "data": {
    "id": 1
  }
}
```

| Kode Status | Keterangan |
| :---: | :--- |
| `200` | Pesanan berhasil dihapus |
| `400` | Parameter `:id` tidak valid (bukan bilangan bulat positif atau melebihi `2147483647`: huruf, `0`, negatif, desimal) |
| `401` | Token autentikasi tidak ada, tidak valid, atau kedaluwarsa |
| `404` | Pesanan dengan ID tersebut tidak ditemukan (termasuk saat menghapus ID yang sama dua kali — perilaku ini wajar karena query menggunakan `DELETE ... RETURNING id`) |
| `500` | Kesalahan pada server |
| `503` | Layanan database sedang tidak tersedia |

### 📝 Keputusan Teknis & Aturan Pengembangan
- **Konversi string numerik (`jumlah`):** Input `"5"` pada JSON dikonversi menjadi integer `5` oleh Joi; input non-numerik seperti `"lima"`, desimal `5.5`, `0`, `-1`, atau `> 2147483647` ditolak `400`.
- **Hapus ulang ID yang sama:** Percobaan kedua mengembalikan `404` karena baris sudah terhapus (`DELETE ... RETURNING id`), tidak ada risiko kerusakan data.
- **Dua `PUT` bersamaan:** Untuk admin tunggal, digunakan strategi *last-write-wins* (permintaan terakhir yang menang); locking/versioning di luar lingkup.
- **Keamanan query SQL:** Wajib menggunakan parameterized query (`$1, $2, ...`) di seluruh `src/penyimpanan_data_batik.js`. **Dilarang keras** melakukan interpolasi string variabel ke dalam teks SQL (periksa sebelum setiap commit).

### 🧪 Daftar Skenario Pengujian Manual (Kirim & Harapan)

| Fitur / Area | Input / Kondisi | Status Diharapkan |
| :--- | :--- | :---: |
| **Lintas Fitur** | Rute tidak dikenal (`GET /api/v1/tidak-ada`) | `404` JSON |
| **Lintas Fitur** | Database PostgreSQL mati saat `POST /auth/login` | `503` JSON |
| **Lintas Fitur** | Request `POST`/`PUT` tanpa body dan tanpa `Content-Type` | `400` JSON (`wajib diisi`) |
| **Login** | 5 percobaan login gagal dari IP yang sama dalam 15 menit | `429` JSON dengan `retryAfter` |
| **Login** | Username kurang dari 3 karakter (mis. `"ab"`) | `400` JSON |
| **Login / Guard** | Token kedaluwarsa vs token salah | `401` JSON (pesan berbeda) |
| **Tambah (`POST`)** | `jumlah`: `"lima"`, `5.5`, `0`, `-1`, `2147483648` | `400` JSON |
| **Tambah (`POST`)** | `jumlah`: `"5"` (string numerik) | `201` JSON (`jumlah: 5`) |
| **Tambah (`POST`)** | `tanggal`: `2024-02-30`, `32-13-2024`, tanggal masa depan | `400` JSON |
| **Tambah (`POST`)** | Tanpa token | `401` JSON |
| **Tambah (`POST`)** | Input mengandung tanda kutip (`' ; --`) | `201` (tersimpan aman sebagai teks) |
| **Ubah (`PUT`)** | ID tidak ada di database (mis. `999999`) | `404` JSON |
| **Ubah (`PUT`)** | ID tidak valid (`abc`, `0`, `-1`, `2147483648`) atau tanggal masa depan | `400` JSON |
| **Hapus (`DELETE`)** | ID valid ada di DB, lalu hapus ID yang sama lagi | `200` lalu `404` JSON |
| **Hapus (`DELETE`)** | ID `0`, `-1`, `abc`, `1.5`, `2147483648`, atau `/pesanan/impor` | `400` JSON |

#### `POST /pesanan/impor`
**Request:** `multipart/form-data` dengan field `file` berisi file `.xlsx`, `.xls`, atau `.csv` (ukuran maksimal **5 MB**, jumlah data maksimal **100 baris**).

Header kolom spreadsheet yang dibutuhkan: `tanggal`, `motif`, `jumlah`, `asal_pelanggan` (atau alias `asal`). Pemisah CSV mendukung koma (`,`) dan titik koma (`;`). Format tanggal yang didukung adalah `YYYY-MM-DD` (atau sel tanggal Excel yang otomatis dinormalisasi ke `YYYY-MM-DD`).

> [!NOTE]
> Baris yang valid tetap disimpan dan baris yang rusak dilaporkan beserta nomor barisnya (`detail_gagal`). Jika file yang sama diimpor ulang, data akan ditambahkan kembali sebagai entri baru.
> Kode error khusus unggahan: `413` jika file melebihi 5 MB, `415` jika ekstensi file bukan `.xlsx`/`.xls`/`.csv`, dan `400` jika file kosong, kolom wajib hilang, atau melebihi 100 baris.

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
git clone https://github.com/kashizuki/backend-batik-deden.git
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
  Express Router (/api/v1)   ◄── Swagger UI (/api-docs, dari swagger.js)
        │
        ├─── [Middleware] verifikasiToken  →  Cek JWT (Cookie / Bearer)
        ├─── [Middleware] validasiLogin    →  Validasi Joi body login
        ├─── [Middleware] validasiPesanan  →  Validasi Joi body pesanan
        ├─── [Middleware] validasiId       →  Validasi parameter :id (bilangan bulat positif)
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
        │   - Melempar custom exception:
        │       NotFoundError (404), BadRequestError (400),
        │       ConflictError (409), AuthenticationError (401) → diteruskan via next(err)
        ▼
  Data Layer (penyimpanan_data_batik.js)
        │   - tambahPesanan (INSERT)
        │   - ubahPesanan (UPDATE)
        │   - hapusPesanan (DELETE)
        │   - tambahPesananMassal (Bulk INSERT)
        ▼
  PostgreSQL (via pg Pool)
```
