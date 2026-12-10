
const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
    level: 'info',

    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),

        winston.format.errors({ stack: true }),

        winston.format.json()
    ),

    transports: [
        // Display logs in terminal
        new winston.transports.Console(),

        // Store all logs
        new winston.transports.File({
            filename: path.join(__dirname, '../logs/combined.log')
        }),

        // Store only errors
        new winston.transports.File({
            filename: path.join(__dirname, '../logs/error.log'),
            level: 'error'
        })
    ]
});

module.exports = logger;
