import { loginAdmin } from '../services/authService.js';

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER: Login admin
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/login
 * Kredensial sudah divalidasi oleh middleware validasiLogin (tersedia di req.dataLogin).
 * Token dikembalikan sebagai cookie HttpOnly sekaligus di body respons.
 */
export const handleLogin = async (req, res, next) => {
    const { username, password } = req.dataLogin;

    try {
        const token = await loginAdmin(username, password);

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
        return next(err);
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
