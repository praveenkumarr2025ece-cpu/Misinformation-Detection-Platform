
const adminMiddleware = (req, res, next) => {

    // Check whether user is authenticated
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required. Please login first.'
        });
    }

    // Check administrator role
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }

    next();
};

module.exports = adminMiddleware;
