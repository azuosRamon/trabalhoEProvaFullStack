const {z}= require('zod');

const marcaSchema = z.object({
    nome: z.string({
        required_error: "O nome é obrigatório!",
        invalid_type_error: "O nome do jogo deve ser um texto!"
    }).min(2, "o nome deve conter pelo menos 2 caracteres"),
    categoria: z.string({
        required_error: "A categoria é obrigatória!",
        invalid_type_error: "A categoria deve ser um texto!"
    }),
    anoOrigem: z.coerce.number({
        required_error: "O ano de origem é obrigatorio!",
        invalid_type_error: "O ano deve ser um número"
    }).positive("o preço deve ser um número maior do que zero."),
    descricao: z.string().max(150, "A descrição pode conter no máximo 150 caracteres.")
}).passthrough();

module.exports = marcaSchema;