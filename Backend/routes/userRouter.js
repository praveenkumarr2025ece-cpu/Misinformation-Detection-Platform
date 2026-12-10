
const express = require('express');

const {
    getSettings,
    updateSettings
} = require('../controllers/settingsController');

const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    updateUserStatus,
    deleteUser,
    registerUser,
    loginUser
} = require('../controllers/userController');

const {
    requestPasswordReset,
    verifyResetOTP,
    resetPassword
} = require('../controllers/passwordResetController');

const {
    getProfile,
    updateProfile
} = require('../controllers/profileController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const userRouter = express.Router();

// Profile routes
userRouter.get('/profile', authMiddleware, getProfile);
userRouter.put('/profile', authMiddleware, updateProfile);

// Registration and login
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);

// PASSWORD RESET ROUTES
userRouter.post('/forgot-password', requestPasswordReset);
userRouter.post('/verify-reset-otp', verifyResetOTP);
userRouter.post('/reset-password', resetPassword);

// User settings
userRouter.get('/settings', authMiddleware, getSettings);
userRouter.put('/settings', authMiddleware, updateSettings);

// ADMIN ONLY USER MANAGEMENT ROUTES
userRouter.get(
    '/',
    authMiddleware,
    adminMiddleware,
    getUsers
);

userRouter.get(
    '/:id',
    authMiddleware,
    adminMiddleware,
    getUserById
);

userRouter.post(
    '/',
    authMiddleware,
    adminMiddleware,
    createUser
);

userRouter.put(
    '/:id',
    authMiddleware,
    adminMiddleware,
    updateUser
);

userRouter.patch(
    '/:id/status',
    authMiddleware,
    adminMiddleware,
    updateUserStatus
);

userRouter.delete(
    '/:id',
    authMiddleware,
    adminMiddleware,
    deleteUser
);

module.exports = userRouter;
