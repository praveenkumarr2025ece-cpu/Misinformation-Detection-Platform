
const logger = require('../lib/logger');

const adminMiddleware = (req, res, next) => {

    // Check whether user is authenticated
    if (!req.user) {

        logger.warn({
            message: 'Admin authorization failed: Authentication required',
            method: req.method,
            url: req.originalUrl
        });

        return res.status(401).json({
            success: false,
            message: 'Authentication required. Please login first.'
        });
    }

    // Check administrator role
    if (req.user.role !== 'admin') {

        logger.warn({
            message: 'Unauthorized admin access attempt',
            userId: req.user.id,
            userRole: req.user.role,
            method: req.method,
            url: req.originalUrl
        });

        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }

    // Admin authorization successful
    next();
};

module.exports = adminMiddleware;
