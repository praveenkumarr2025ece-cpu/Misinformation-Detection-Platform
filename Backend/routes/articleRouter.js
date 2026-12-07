
const express = require('express');

const {
    getArticles,
    getArticleById,
    createArticle,
    getMyArticles,
    updateArticle,
    deleteArticle,
    verifyArticle
} = require('../controllers/articleController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const articleRouter = express.Router();

// Public route
// Admin-only: view articles submitted by normal users
articleRouter.get(
    '/',
    authMiddleware,
    adminMiddleware,
    getArticles
);

// Protected user routes
articleRouter.get('/my-articles', authMiddleware, getMyArticles);
articleRouter.post('/', authMiddleware, createArticle);

// Admin-only verification route
articleRouter.patch(
    '/:id/verify',
    authMiddleware,
    adminMiddleware,
    verifyArticle
);

// Article ID routes
articleRouter.get('/:id', getArticleById);

articleRouter.put(
    '/:id',
    authMiddleware,
    updateArticle
);

articleRouter.delete(
    '/:id',
    authMiddleware,
    deleteArticle
);

module.exports = articleRouter;
