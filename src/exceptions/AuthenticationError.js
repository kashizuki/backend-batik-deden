import { ClientError } from './ClientError.js';

/**
 * Dilempar ketika autentikasi gagal (HTTP 401).
 * Contoh: username atau password salah saat login.
 */
export class AuthenticationError extends ClientError {
    /**
     * @param {string} message - Pesan error (default: 'Autentikasi gagal').
     */
    constructor(message = 'Autentikasi gagal') {
        super(message, 401);
        this.name = 'AuthenticationError';
    }
}
