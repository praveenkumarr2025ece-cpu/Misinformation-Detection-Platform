
const logger = require('../lib/logger');

const errorMiddleware = (err, req, res, next) => {

    const statusCode = err.statusCode || 500;

    // Record error details using Winston
    logger.error({
        message: err.message || 'Internal Server Error',
        statusCode: statusCode,
        method: req.method,
        url: req.originalUrl,
        stack: err.stack
    });

    // Send error response to frontend
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });

};

module.exports = errorMiddleware;
