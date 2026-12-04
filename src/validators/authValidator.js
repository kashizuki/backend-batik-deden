import Joi from 'joi';

// ─────────────────────────────────────────────────────────────────────────────
// SKEMA VALIDASI: Login admin
// ─────────────────────────────────────────────────────────────────────────────

export const skemaLogin = Joi.object({
    username: Joi.string()
        .trim()
        .min(3)
        .max(100)
        .required()
        .messages({
            'string.base': '"username" harus berupa teks.',
            'string.empty': '"username" tidak boleh kosong.',
            'string.min': '"username" minimal harus memiliki {#limit} karakter.',
            'string.max': '"username" maksimal hanya boleh {#limit} karakter.',
            'any.required': '"username" wajib diisi.',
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
