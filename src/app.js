const express = require('express');
const conectarMongoDb = require('./config/mongoConnection');
const jogoRoutes = require('./routes/jogo.routes');
const userRoutes = require('./routes/user.routes');
const veiculoRoutes = require('./routes/veiculos.routes');
const marcaRoutes = require('./routes/marca.routes')
const path = require('path');
const helmet = require('helmet')
const cors = require('cors');
const {swaggerUi, swaggerSpec}= require('./config/swagger');
const errorHandler = require('./middlewares/errorHandler');
const { error } = require('console');
const cookieParser = require('cookie-parser');


const app = express();

app.use(helmet({
    crossOriginResourcePolicy: {policy: "cross-origin"}
}));

app.use(cors({
    //origem permitida( le do envi ou assume o padrao do react)
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(cookieParser());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

conectarMongoDb();


app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, '../uploads'))); // libera o conteudo da pasta para ser mostrado

app.use('/jogo', jogoRoutes);
app.use('/user', userRoutes);
app.use('/veiculos', veiculoRoutes);
app.use('/marcas', marcaRoutes);

app.use(errorHandler);


module.exports = app;
