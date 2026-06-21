const {z}= require('zod');

const veiculoSchema = z.object({
    modelo: z.string({
        required_error: "O modelo é obrigatório!",
        invalid_type_error: "O nome do jogo deve ser um texto!"
    }).min(2, "o nome deve conter pelo menos 2 caracteres"),
    categoria: z.enum(['Carro','Moto'],{
        required_error: "A categoria é obrigatória!",
        invalid_type_error: "Categorias permitidas: 'Carro' ou 'Moto'"
    }),
    marca: z.string({
        required_error: "A marca é obrigatória!"
    }),
    anoFabricado: z.coerce.number({
        required_error: "O ano de fabricação é obrigatorio!",
        invalid_type_error: "O ano deve ser um número"
    }).positive("o preço deve ser um número maior do que zero."),
    anoModelo: z.coerce.number({
        invalid_type_error: "O ano deve ser um número"
    }).positive("o preço deve ser um número maior do que zero."),
    preco: z.coerce.number({
        required_error: "O preco é obrigatorio!",
        invalid_type_error: "O preço deve ser um número"
    }).positive("o preço deve ser um número maior do que zero.")
}).passthrough();

module.exports = veiculoSchema;