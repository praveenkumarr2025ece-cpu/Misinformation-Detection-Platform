
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // Registered phone number for SMS OTP
    phone: {
        type: String,
        trim: true,
        unique: true,
        sparse: true
    },

    // Phone verification status
    phoneVerified: {
        type: Boolean,
        default: false
    },

    password: {
        type: String,
        required: true
    },

    // User role for authorization
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },

    // Account activation status
    isActive: {
        type: Boolean,
        default: true
    },

    preferences: {
        notifications: {
            type: Boolean,
            default: true
        },

        darkMode: {
            type: Boolean,
            default: false
        }
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
