import Joi from 'joi';

const stringTanpaKontrol = Joi.string()
    .trim()
    .min(2)
    .max(100)
    .pattern(/^[^\u0000-\u001F\u007F]+$/)
    .messages({
        'string.base': '{{#label}} harus berupa teks.',
        'string.empty': '{{#label}} tidak boleh kosong.',
        'string.min': '{{#label}} minimal harus memiliki {#limit} karakter.',
        'string.max': '{{#label}} maksimal hanya boleh {#limit} karakter.',
        'string.pattern.base': '{{#label}} mengandung karakter yang tidak diizinkan.',
        'any.required': '{{#label}} wajib diisi.',
    });

export const skemaPesanan = Joi.object({
    tanggal: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/, 'format YYYY-MM-DD')
        .custom((value, helpers) => {
            const [tahun, bulan, hari] = value.split('-').map(Number);
            const tgl = new Date(tahun, bulan - 1, hari);

            // Pastikan komponen tanggal tidak meluap (misalnya 2024-02-30 → 2024-03-01)
            if (
                isNaN(tgl.getTime()) ||
                tgl.getFullYear() !== tahun ||
                tgl.getMonth() !== bulan - 1 ||
                tgl.getDate() !== hari
            ) {
                return helpers.error('tanggal.invalid');
            }

            const hariIni = new Date();
            hariIni.setHours(0, 0, 0, 0);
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

    motif: stringTanpaKontrol.required(),

    jumlah: Joi.number()
        .integer()
        .min(1)
        .max(2147483647)
        .required()
        .messages({
            'number.base': '"jumlah" harus berupa angka.',
            'number.integer': '"jumlah" harus berupa angka bulat (tidak boleh desimal).',
            'number.min': '"jumlah" minimal harus bernilai {#limit} (tidak boleh 0 atau minus).',
            'number.max': '"jumlah" maksimal bernilai {#limit}.',
            'any.required': '"jumlah" wajib diisi.',
        }),

    asal_pelanggan: stringTanpaKontrol.required(),
});
