
const express = require('express');
const dotenv = require('dotenv');

// Load environment variables first
dotenv.config();

const connectDB = require('./config/db');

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

// Middlewares
app.use(express.json());

app.use(helmet());

app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true
}));

// Routes
app.use(Egrouter);
app.use('/todo', todoRouter);
app.use('/user', userRouter);
app.use('/articles', articleRouter);
app.use('/reports', reportRouter);
app.use('/notifications', notificationRouter);
app.use('/contact', contactRouter);
app.use('/upload', uploadRouter);
app.use('/ai', aiRouter);
// Global error middleware (must be last)
app.use(errorMiddleware);

// Database connection
connectDB();

// Start server
app.listen(process.env.PORT || 3000, () => {
    console.log(`Server running on http://localhost:${process.env.PORT || 3000}`);
});
