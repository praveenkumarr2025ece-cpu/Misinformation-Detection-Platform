
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../lib/logger');

const authMiddleware = async (req, res, next) => {
    try {
        // 1. Get token from request headers
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {

            logger.warn({
                message: 'Authentication failed: Missing or invalid authorization header',
                method: req.method,
                url: req.originalUrl
            });

            return res.status(401).json({
                success: false,
                message: 'Access denied. Please login first.'
            });
        }

        // 2. Extract token
        const token = authHeader.split(' ')[1];

        // 3. Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // 4. Find current user in MongoDB
        const user = await User.findById(decoded.id)
            .select('-password');

        if (!user) {

            logger.warn({
                message: 'Authentication failed: User account not found',
                method: req.method,
                url: req.originalUrl
            });

            return res.status(401).json({
                success: false,
                message: 'User account not found. Please login again.'
            });
        }

        // 5. Check whether account is active
        if (user.isActive === false) {

            logger.warn({
                message: 'Authentication failed: Deactivated user account',
                userId: user._id.toString(),
                method: req.method,
                url: req.originalUrl
            });

            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated. Please contact the administrator.'
            });
        }

        // 6. Store current database user information
        req.user = {
            id: user._id.toString(),
            role: user.role || 'user',
            name: user.name,
            email: user.email
        };

        // 7. Continue to the requested route
        next();

    } catch (error) {

        if (
            error.name === 'TokenExpiredError' ||
            error.name === 'JsonWebTokenError'
        ) {

            logger.warn({
                message: 'JWT authentication failed',
                errorName: error.name,
                method: req.method,
                url: req.originalUrl
            });

            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }

        logger.error({
            message: 'Unexpected authentication middleware error',
            errorMessage: error.message,
            method: req.method,
            url: req.originalUrl,
            stack: error.stack
        });

        next(error);
    }
};

module.exports = authMiddleware;
