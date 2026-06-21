const {z}= require('zod');

const jogoSchema = z.object({
    nome: z.string({
        required_error: "O nome do jogo é obrigatório!",
        invalid_type_error: "O nome do jogo deve ser um texto!"
    }).min(2, "o nome deve conter pelo menos 2 caracteres"),
    genero: z.string({
        invalid_type_error: "o genero deve ser um texto!"
    }),
    plataforma: z.string({
        required_error: "A plataforma é obrigatória!"
    }),
    preco: z.coerce.number({
        required_error: "O preco é obrigatorio!",
        invalid_type_error: "O preço deve ser um número"
    }).positive("o preço deve ser um número maior do que zero.")
});

module.exports = jogoSchema;