
const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    content: {
        type: String,
        required: true
    },

    source: {
        type: String,
        required: true
    },

    // Cloudinary image details
    imageUrl: {
        type: String,
        default: ''
    },

    imagePublicId: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: ['Pending', 'Verified', 'Fake News', 'Under Review'],
        default: 'Pending'
    },

    verificationRemarks: {
        type: String,
        default: ''
    },

    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    verifiedAt: {
        type: Date,
        default: null
    },

    submittedAt: {
        type: Date,
        default: Date.now
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }

});

module.exports = mongoose.model('Article', articleSchema);
