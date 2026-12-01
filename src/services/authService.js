import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { AuthenticationError } from '../exceptions/AuthenticationError.js';

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE: Autentikasi admin
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Mencari user berdasarkan email, memverifikasi password, lalu membuat JWT.
 * @param {string} email - Email dari request login.
 * @param {string} password - Password plaintext dari request login.
 * @returns {Promise<string>} Token JWT yang sudah ditandatangani.
 * @throws {Error} Dengan statusCode 401 jika kredensial salah, atau 500 jika ada masalah server.
 */
export const loginAdmin = async (email, password) => {
    // Cari user di database berdasarkan email
    const result = await pool.query(
        'SELECT id, email, password_hash FROM users WHERE email = $1',
        [email]
    );

    const user = result.rows[0];

    // Jika user tidak ditemukan atau password tidak cocok, kembalikan pesan error yang sama
    // (tidak membedakan keduanya untuk mencegah user enumeration)
    const passwordCocok = user
        ? await bcrypt.compare(password, user.password_hash)
        : false;

    if (!passwordCocok || !user) {
        throw new AuthenticationError('Email atau password salah.');
    }

    // Buat dan tandatangani JWT
    
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET belum di-set di .env');
    }
    
    const payload = { id: user.id, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });


    return token;
};
