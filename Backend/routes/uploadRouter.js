
const express = require('express');

const upload = require('../middleware/uploadMiddleware');
const { uploadImage } = require('../controllers/uploadController');

const authMiddleware = require('../middleware/authMiddleware');

const uploadRouter = express.Router();

// Upload article image
uploadRouter.post(
    '/image',
    authMiddleware,
    upload.single('image'),
    uploadImage
);

module.exports = uploadRouter;
