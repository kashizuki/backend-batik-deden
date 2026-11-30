import { loginAdmin } from '../services/authService.js';

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Login admin
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/login
 * Kredensial sudah divalidasi oleh middleware validasiLogin (tersedia di req.dataLogin).
 * Token dikembalikan sebagai cookie HttpOnly sekaligus di body respons.
 */
export const handleLogin = async (req, res) => {
    const { email, password } = req.dataLogin;

    try {
        const token = await loginAdmin(email, password);

        // Kirim token sebagai cookie HttpOnly agar tidak bisa diakses JS di browser
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 8 * 60 * 60 * 1000, // 8 jam dalam milidetik
        });

        return res.status(200).json({
            status: 'berhasil',
            pesan: 'Login berhasil.',
            token, // disertakan juga di body untuk client berbasis API (non-browser)
        });
    } catch (err) {
        const statusCode = err.statusCode ?? 500;
        const pesan = statusCode === 500
            ? 'Terjadi kesalahan pada server saat proses login.'
            : err.message;
        console.error('Gagal login:', err.message);
        return res.status(statusCode).json({ status: 'gagal', pesan });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Logout admin
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/logout
 * Menghapus cookie token dari browser.
 */
export const handleLogout = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    });
    return res.status(200).json({ status: 'berhasil', pesan: 'Logout berhasil.' });
};
