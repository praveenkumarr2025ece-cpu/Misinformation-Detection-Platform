
const mongoose = require('mongoose');
const logger = require('../lib/logger');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL, {
            serverSelectionTimeoutMS: 5000,
            bufferCommands: false
        });

        logger.info('MongoDB connected successfully');

    } catch (err) {

        // Log main MongoDB connection error
        logger.error({
            message: 'MongoDB connection failed',
            errorName: err.name,
            errorMessage: err.message,
            stack: err.stack
        });

        // Log individual server errors
        if (err.reason && err.reason.servers) {

            for (const [address, server] of err.reason.servers) {

                logger.error({
                    message: 'MongoDB individual server error',
                    server: address,
                    reason: server.error?.message || 'Unknown'
                });

            }
        }

        // Keep detailed error information in terminal
        console.error('MongoDB connection error:', err.message);
    }
};

module.exports = connectDB;
