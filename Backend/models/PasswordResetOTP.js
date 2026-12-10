
const mongoose = require('mongoose');

const passwordResetOTPSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },

    otpHash: {
        type: String,
        required: true
    },

    channel: {
        type: String,
        enum: ['email', 'phone'],
        required: true
    },

    destination: {
        type: String,
        required: true
    },

    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 }
    },

    attempts: {
        type: Number,
        default: 0
    },

    used: {
        type: Boolean,
        default: false
    },

    resetTokenHash: {
        type: String,
        default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    'PasswordResetOTP',
    passwordResetOTPSchema
);
