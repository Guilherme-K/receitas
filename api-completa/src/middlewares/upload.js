import multer from 'multer';
import path from 'node:path';

import createError from '../utils/createError.js';

// Pasta das imagens (o multer cria a pasta se ela não existir)
const folder = 'uploads/recipes';

// Extensões de imagem aceitas
const extensions = ['.jpg', '.jpeg', '.png', '.webp'];

// Grava no disco com nome único, ex.: recipe-53-1765198800000.jpg
const storage = multer.diskStorage({
    destination: folder,
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `recipe-${req.params.id}-${Date.now()}${ext}`);
    }
});

// Recusa o que não for JPG, PNG ou WebP
function fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!extensions.includes(ext)) {
        return cb(createError(400, 'Envie uma imagem JPG, PNG ou WebP'));
    }
    cb(null, true);
}

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 } // 2 MB
});

// Mensagens em português para os erros do multer
const messages = {
    LIMIT_FILE_SIZE: 'A imagem deve ter no máximo 2 MB',
    LIMIT_UNEXPECTED_FILE: 'Envie o arquivo no campo image'
};

// Recebe 1 arquivo no campo "image" e grava em req.file
function uploadImage(req, res, next) {
    upload.single('image')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            return next(createError(400, messages[err.code] || err.message));
        }
        next(err);
    });
}

export { uploadImage, folder };
