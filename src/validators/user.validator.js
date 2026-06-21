const z = require('zod');
const passwordValitation = z.string({
    required_error: "A senha é obrigatoria."
})
.min(8, "A senha fornecida deve conter pelo menos 8 caracteres.")
.regex(/[A-Z]/, "A senha deve conter pelo menos uma letra maiuscula.")
.regex(/[a-z]/, "A senha deve conter pelo menos uma letra minuscula.")
.regex(/[0-9]/, "A senha deve conter pelo menos um numero.")
.regex(/[^A-Za-z0-9]/, "A senha deve conter pelo menos um caractere especial.")
const userSchema = z.object({
    nome: z.string({
        required_error: "O nome é obrigatório"
    }).min(3, "O nome deve conter ao menos 3 caracteres."),
    email: z.string({
        required_error: "O email é obrigatório."
    }).email("Insira um formato de email válido. (ex: user@email.com)"),
    password: passwordValitation,
    role: z.enum(['user'], { invalid_type_error: "Role não identificada." }).default('user').optional()
})
const resetPasswordSchema = z.object({
    novaSenha: passwordValitation,
    token: z.string().optional()
})
module.exports = { userSchema, resetPasswordSchema };