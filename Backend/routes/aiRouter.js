
const express = require('express');

const {
    testAI,
    analyzeArticle
} = require('../controllers/aiController');

const aiRouter = express.Router();

// Test OpenRouter connection
aiRouter.post('/test', testAI);

// Analyze a news article
aiRouter.post('/analyze', analyzeArticle);

module.exports = aiRouter;
