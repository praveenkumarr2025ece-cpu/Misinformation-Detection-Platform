
const express = require('express');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

dotenv.config();

// Winston logger
const logger = require('./lib/logger');

const connectDB = require('./config/db');
const User = require('./models/User');

const Egrouter = require('./routes/Egrouter');
const todoRouter = require('./routes/todoRouter');

const cors = require('cors');
const helmet = require('helmet');

const errorMiddleware = require('./middleware/errorMiddleware');

const userRouter = require('./routes/userRouter');
const articleRouter = require('./routes/articleRouter');
const reportRouter = require('./routes/reportRouter');
const notificationRouter = require('./routes/notificationRouter');
const contactRouter = require('./routes/contactRouter');
const uploadRouter = require('./routes/uploadRouter');
const aiRouter = require('./routes/aiRouter');

const app = express();

const server = http.createServer(app);

// Allowed frontend origins
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',

    ...(process.env.CLIENT_URL || '')
        .split(',')
        .map(origin => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean)
];

// Create Socket.IO server
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Make Socket.IO available inside Express routes
app.set('io', io);

// Middlewares
app.use(express.json());
app.use(helmet());

app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true
}));

// Existing routes
app.use(Egrouter);
app.use('/todo', todoRouter);
app.use('/user', userRouter);
app.use('/articles', articleRouter);
app.use('/reports', reportRouter);
app.use('/notifications', notificationRouter);
app.use('/contact', contactRouter);
app.use('/upload', uploadRouter);
app.use('/ai', aiRouter);

// Global error middleware
app.use(errorMiddleware);

// Socket.IO JWT authentication
io.use(async (socket, next) => {
    try {
        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error('Authentication required'));
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id)
            .select('-password');

        if (!user) {
            return next(new Error('User account not found'));
        }

        if (user.isActive === false) {
            return next(new Error('User account is deactivated'));
        }

        socket.userId = user._id.toString();

        next();

    } catch (error) {
        logger.warn(
            `Socket authentication failed: ${error.message}`
        );

        next(new Error('Invalid or expired authentication token'));
    }
});

// Socket.IO connection
io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    const userRoom = `user_${socket.userId}`;

    socket.join(userRoom);

    logger.info(`User joined private room: ${userRoom}`);

    socket.on('disconnect', () => {
        logger.info(`Socket disconnected: ${socket.id}`);
    });
});

// Start server only after MongoDB connects successfully
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 3000;

        server.listen(PORT, '0.0.0.0', () => {
            logger.info(`Server listening on port ${PORT}`);
            logger.info('Socket.IO is ready!');
        });

    } catch (error) {
        logger.error(
            `Server startup aborted: ${error.message}`
        );

        process.exit(1);
    }
};

startServer();
