
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
    try {
        // 1. Get token from request headers
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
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
            return res.status(401).json({
                success: false,
                message: 'User account not found. Please login again.'
            });
        }

        // 5. Check whether account is active
        // Missing isActive means active for older accounts
        if (user.isActive === false) {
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
        if (error.name === 'TokenExpiredError' ||
            error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }

        next(error);
    }
};

module.exports = authMiddleware;
