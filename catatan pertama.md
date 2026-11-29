# Catatan Serah Terima: Setup Backend

Dokumen ini berisi rangkuman progress konfigurasi, instalasi dependensi, dan arsitektur file yang telah dibuat pada proyek backend ini.

---

## 1. Ringkasan Proyek
- **Nama Proyek:** backend
- **Lingkungan:** Node.js (dengan konfigurasi ES Module / `import` - `export`)
- **Tujuan:** RESTful API Backend (Notes App / Proyek Dicoding) menggunakan Express, PostgreSQL, dan Joi.

---

## 2. Rincian Pekerjaan yang Telah Dilakukan

### A. Inisialisasi Proyek & Konfigurasi NPM
- File `package.json` telah dibuat dan dikonfigurasi.
- Mengaktifkan **ES Module** dengan menambahkan properti `"type": "module"`.
- Menyiapkan script runner di `package.json`:
  - `npm run dev` : Menjalankan server menggunakan `nodemon src/server.js` (hot reload saat kode berubah).
  - `npm start`   : Menjalankan server production menggunakan `node src/server.js`.

### B. Dependensi yang Telah Terpasang
1. **Dependensi Utama (`dependencies`)**:
   - `express` (`^5.3.0`): Web framework utama untuk routing dan HTTP server.
   - `pg` (`^8.23.1`): Driver klien PostgreSQL resmi untuk Node.js.
   - `joi` (`^18.3.2`): Pustaka validasi skema input/payload data request.
   - `dotenv` (`^18.0.10`): Pustaka pembaca konfigurasi variabel lingkungan dari file `.env`.
2. **Dependensi Pengembangan (`devDependencies`)**:
   - `nodemon` (`^3.1.14`): Tool otomatis restart server saat terjadi perubahan file kode.

### C. Konfigurasi Git Ignore (`.gitignore`)
File `.gitignore` telah dibuat untuk mencegah file sensitif dan berukuran besar masuk ke repository:
- Mengabaikan file kredensial rahasia: `.env`
- Mengabaikan direktori pustaka lokal: `node_modules`

### D. Struktur Kode Sumber (`src/`)
Struktur folder telah dirancang modular dengan pemisahan tanggung jawab (*separation of concerns*):

```text
backend/
├── .gitignore
├── package-lock.json
├── package.json
├── catatan pertama.md
└── src/
    ├── server.js        # Entry point aplikasi Express
    ├── db.js            # Modul koneksi PostgreSQL (Pool)
    ├── router.js        # Definisi rute/endpoint HTTP
    ├── controller.js    # Logika penanganan request & response
    └── notes.js         # Model data / query data catatan
```

### E. Implementasi Server Awal (`src/server.js`)
File `src/server.js` telah diimplementasikan dengan:
- Pemuatan variabel lingkungan menggunakan `import 'dotenv/config'`.
- Inisialisasi Express server.
- Middleware built-in `express.json()` untuk parsing payload JSON pada body request.
- Konfigurasi port dan host dinamis melalui `process.env.PORT` dan `process.env.HOST` (default: `localhost:3000`).

---

## 3. Rencana Kerja Selanjutnya (Next Steps / To-Do List)

1. **Membuat File Lingkungan (`.env`)**:
   - Menyimpan variabel konfigurasi server (`PORT`, `HOST`) dan koneksi database (`PGUSER`, `PGHOST`, `PGPASSWORD`, `PGDATABASE`, `PGPORT`).
2. **Implementasi Koneksi Database (`src/db.js`)**:
   - Membuat instance `Pool` dari package `pg` menggunakan konfigurasi `.env`.
3. **Validasi Request dengan Joi**:
   - Membuat skema validasi payload data (misalnya: judul, isi catatan, tags) agar input terverifikasi sebelum masuk ke database.
4. **Implementasi Routing & Controller**:
   - Menyusun endpoint CRUD (Create, Read, Update, Delete) di `src/router.js`.
   - Mengisi logika handler dan query SQL di `src/controller.js` atau `src/notes.js`.
5. **Inisialisasi Git Repository**:
   - Menjalankan `git init` dan membuat initial commit.
