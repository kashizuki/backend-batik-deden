import { ClientError } from './ClientError.js';

/**
 * Dilempar ketika request client tidak valid (HTTP 400).
 * Contoh: format file tidak bisa dibaca, data kosong, dsb.
 */
export class BadRequestError extends ClientError {
    /**
     * @param {string} message - Pesan error (default: 'Request tidak valid').
     */
    constructor(message = 'Request tidak valid') {
        super(message, 400);
        this.name = 'BadRequestError';
    }
}
