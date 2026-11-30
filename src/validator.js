import Joi from 'joi';

// Tanggal hari ini (awal hari, tanpa komponen waktu) untuk validasi batas atas
const hariIni = new Date();
hariIni.setHours(0, 0, 0, 0);

export const skemaPesanan = Joi.object({
    tanggal: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/, 'format YYYY-MM-DD')
        .custom((value, helpers) => {
            const tgl = new Date(value);
            if (isNaN(tgl.getTime())) {
                return helpers.error('tanggal.invalid');
            }
            if (tgl > hariIni) {
                return helpers.error('tanggal.future');
            }
            return value;
        })
        .required()
        .messages({
            'string.base': '"tanggal" harus berupa teks.',
            'string.empty': '"tanggal" tidak boleh kosong.',
            'string.pattern.name': '"tanggal" harus menggunakan format YYYY-MM-DD (contoh: 2024-08-17).',
            'tanggal.invalid': '"tanggal" bukan tanggal yang valid.',
            'tanggal.future': '"tanggal" tidak boleh berupa tanggal di masa depan.',
            'any.required': '"tanggal" wajib diisi.',
        }),

    motif: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required()
        .messages({
            'string.base': '"motif" harus berupa teks.',
            'string.empty': '"motif" tidak boleh kosong.',
            'string.min': '"motif" minimal harus memiliki {#limit} karakter.',
            'string.max': '"motif" maksimal hanya boleh {#limit} karakter.',
            'any.required': '"motif" wajib diisi.',
        }),

    jumlah: Joi.number()
        .integer()
        .min(1)
        .required()
        .messages({
            'number.base': '"jumlah" harus berupa angka.',
            'number.integer': '"jumlah" harus berupa angka bulat (tidak boleh desimal).',
            'number.min': '"jumlah" minimal harus bernilai {#limit} (tidak boleh 0 atau minus).',
            'any.required': '"jumlah" wajib diisi.',
        }),

    asal_pelanggan: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required()
        .messages({
            'string.base': '"asal_pelanggan" harus berupa teks.',
            'string.empty': '"asal_pelanggan" tidak boleh kosong.',
            'string.min': '"asal_pelanggan" minimal harus memiliki {#limit} karakter.',
            'string.max': '"asal_pelanggan" maksimal hanya boleh {#limit} karakter.',
            'any.required': '"asal_pelanggan" wajib diisi.',
        }),
});
