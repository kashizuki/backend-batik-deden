import Joi from 'joi';

// ─────────────────────────────────────────────────────────────────────────────
// SKEMA VALIDASI: Login admin
// ─────────────────────────────────────────────────────────────────────────────

export const skemaLogin = Joi.object({
    email: Joi.string()
        .trim()
        .email({ tlds: { allow: false } })
        .max(100)
        .required()
        .messages({
            'string.base': '"email" harus berupa teks.',
            'string.empty': '"email" tidak boleh kosong.',
            'string.email': '"email" harus menggunakan format yang valid (contoh: nama@domain.com).',
            'string.max': '"email" maksimal hanya boleh {#limit} karakter.',
            'any.required': '"email" wajib diisi.',
        }),

    password: Joi.string()
        .min(6)
        .max(100)
        .required()
        .messages({
            'string.base': '"password" harus berupa teks.',
            'string.empty': '"password" tidak boleh kosong.',
            'string.min': '"password" minimal harus memiliki {#limit} karakter.',
            'string.max': '"password" maksimal hanya boleh {#limit} karakter.',
            'any.required': '"password" wajib diisi.',
        }),
});
