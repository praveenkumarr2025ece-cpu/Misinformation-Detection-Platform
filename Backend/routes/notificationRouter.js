
const express = require('express');

const {
    createNotification,
    getNotifications,
    markAsRead,
    deleteNotification
} = require('../controllers/notificationController');

const authMiddleware = require('../middleware/authMiddleware');

const notificationRouter = express.Router();

// All notification routes require login
notificationRouter.post('/', authMiddleware, createNotification);

notificationRouter.get('/', authMiddleware, getNotifications);

notificationRouter.put('/:id/read', authMiddleware, markAsRead);

notificationRouter.delete('/:id', authMiddleware, deleteNotification);

module.exports = notificationRouter;
