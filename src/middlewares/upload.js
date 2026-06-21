const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb)=>{
        cb(null, 'uploads/'); // salva as imagens nesse caminho
    },
    filename: (req, file, cb) =>{
        const codigoUnico = Date.now();
        const extensao = path.extname(file.originalname);
        cb(null, `${codigoUnico}-${file.fieldname}${extensao}`);
    }
});

const fileFilter = (req, file, cb) =>{
    const tiposPermitidos = /jpeg|jpg|png|webp/;
    const extensaoValida = tiposPermitidos.test(path.extname(file.originalname).toLocaleLowerCase());
    const mimeTypeValido = tiposPermitidos.test(file.mimetype);

    if (extensaoValida && mimeTypeValido){
        return cb(null, true);
    }
    cb(new Error('Apenas imagens são permitidas.(jpeg, jpg, png, webp)'))
}


const updload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {fileSize: 2 * 1024 * 1024} // limite de tamanho com 2mb
})

module.exports = updload;