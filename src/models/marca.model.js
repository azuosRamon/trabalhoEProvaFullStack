const mongoose = require('mongoose');

const MarcaSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: [true, 'O nome é obrigatório'],
        trim: true
    },
    categoria: {
        type: String,
        default: "Não informado"
    },
    anoOrigem: {
        type: Number,
        required: [true, 'O ano de origem é obrigatório']
    },
    descricao: {
        type: String
        },
    capa: {
        type: String,
        default: null
    },
    userId: {
        type: String,
        required: true
    },
    recursos: {
        type: [String],
        default: []
    }
},
{
    timestamps: true
});

const Marca = mongoose.model('marcaMongo', MarcaSchema);

module.exports = Marca;