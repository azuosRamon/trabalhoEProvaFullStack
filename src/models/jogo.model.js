const mongoose = require('mongoose');

const jogoSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: [true, 'O nome do jogo é obrigatório'],
        trim: true
    },
    genero: {
        type: String,
        default: "Não informado"
    },
    plataforma: {
        type: String,
        default: "Não informado"
    },
    preco: {
        type: Number,
        default: 0.00
    },
    capa: {
        type: String,
        default: null
    },
    galeria:{
        type: [String],
        default: []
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

const Jogo = mongoose.model('jogoMongo', jogoSchema);

module.exports = Jogo