const mongoose = require('mongoose');

const VeiculoSchema = new mongoose.Schema({
    modelo: {
        type: String,
        required: [true, 'O modelo é obrigatório'],
        trim: true
    },
    categoria: {
        type: String,
        required: [true, 'O categoria é obrigatório'],
        default: "Não informado"
    },
    marca: {
        type: String,
        required: [true, 'O marca é obrigatório'],
        default: "Não informado"
    },
    anoFabricado: {
        type: Number,
        required: [true, 'O ano de fabricação é obrigatório']
    },
    anoModelo: {
        type: Number,
        required: [true, 'O ano do modelo é obrigatório']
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

const Veiculo = mongoose.model('veiculoMongo', VeiculoSchema);

module.exports = Veiculo;