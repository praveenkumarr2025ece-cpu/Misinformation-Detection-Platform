
const express = require('express');

const {
    getReportSummary,
    getAdminDashboardSummary
} = require('../controllers/reportController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const reportRouter = express.Router();

// Normal user report summary
reportRouter.get(
    '/summary',
    authMiddleware,
    getReportSummary
);

// Admin dashboard summary - admin only
reportRouter.get(
    '/admin-summary',
    authMiddleware,
    adminMiddleware,
    getAdminDashboardSummary
);

module.exports = reportRouter;
