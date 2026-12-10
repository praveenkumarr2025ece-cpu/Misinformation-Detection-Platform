
const Notification = require('../models/Notification');
const logger = require('../lib/logger');

// 1. Create a notification
exports.createNotification = async (req, res, next) => {
    try {
        const { title, message, type } = req.body;

        if (!title || !message) {
            return res.status(400).json({
                success: false,
                message: 'Title and message are required'
            });
        }

        const notification = await Notification.create({
            userId: req.user.id,
            title,
            message,
            type
        });

        logger.info({
            message: 'Notification created successfully',
            notificationId: notification._id.toString(),
            userId: req.user.id,
            type: notification.type
        });

        res.status(201).json({
            success: true,
            message: 'Notification created successfully',
            data: notification
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get notifications for logged-in user
exports.getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({
            userId: req.user.id
        }).sort({ createdAt: -1 });

        logger.info({
            message: 'User notifications fetched',
            userId: req.user.id,
            count: notifications.length
        });

        res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications
        });

    } catch (error) {
        next(error);
    }
};


// 3. Mark notification as read
exports.markAsRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        logger.info({
            message: 'Notification marked as read',
            notificationId: notification._id.toString(),
            userId: req.user.id
        });

        res.status(200).json({
            success: true,
            message: 'Notification marked as read',
            data: notification
        });

    } catch (error) {
        next(error);
    }
};


// 4. Delete notification
exports.deleteNotification = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        logger.info({
            message: 'Notification deleted successfully',
            notificationId: notification._id.toString(),
            userId: req.user.id
        });

        res.status(200).json({
            success: true,
            message: 'Notification deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};
