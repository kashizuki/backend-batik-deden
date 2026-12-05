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
        .min(8)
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

// ─────────────────────────────────────────────────────────────────────────────
// SKEMA VALIDASI: Lupa kata sandi
// ─────────────────────────────────────────────────────────────────────────────

export const skemaLupaSandi = Joi.object({
    email: Joi.string()
        .trim()
        .lowercase()
        .email({ tlds: { allow: false } })
        .max(255)
        .required()
        .messages({
            'string.base': '"email" harus berupa teks.',
            'string.empty': '"email" tidak boleh kosong.',
            'string.email': 'Format "email" tidak valid.',
            'string.max': '"email" maksimal hanya boleh {#limit} karakter.',
            'any.required': '"email" wajib diisi.',
        }),
});

// ─────────────────────────────────────────────────────────────────────────────
// SKEMA VALIDASI: Atur ulang kata sandi
// ─────────────────────────────────────────────────────────────────────────────

export const skemaAturUlangSandi = Joi.object({
    token: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required()
        .messages({
            'string.base': '"token" harus berupa teks.',
            'string.empty': '"token" tidak boleh kosong.',
            'string.min': '"token" tidak boleh kosong.',
            'string.max': '"token" maksimal hanya boleh {#limit} karakter.',
            'any.required': '"token" wajib diisi.',
        }),

    password: Joi.string()
        .min(8)
        .required()
        .custom((value, helpers) => {
            if (Buffer.byteLength(value, 'utf8') > 72) {
                return helpers.error('string.maxBytes');
            }
            return value;
        })
        .messages({
            'string.base': '"password" harus berupa teks.',
            'string.empty': '"password" tidak boleh kosong.',
            'string.min': '"password" minimal harus memiliki {#limit} karakter.',
            'string.maxBytes': '"password" maksimal 72 byte.',
            'any.required': '"password" wajib diisi.',
        }),
});
