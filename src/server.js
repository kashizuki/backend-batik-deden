import express from 'express';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import router from './routes/router.js';

const app = express();
const host = process.env.HOST || 'localhost';
const port = process.env.PORT || '3000';

app.use(express.json());
app.use(cookieParser());

// Pasang semua rute di bawah prefix /api/v1
app.use('/api/v1', router);

// ─── Error Handler Global ─────────────────────────────────────────────────────
// Menangkap error yang diteruskan via next(err) dari handler manapun.
// Memastikan format respons error konsisten di seluruh aplikasi.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.message);
    const statusCode = err.statusCode ?? 500;
    const pesan = statusCode === 500
        ? 'Terjadi kesalahan pada server.'
        : err.message;
    return res.status(statusCode).json({ status: 'gagal', pesan });
});

app.listen(port, () => {
    console.log(`Server running on http://${host}:${port}`);
});

