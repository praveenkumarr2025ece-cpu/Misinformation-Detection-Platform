
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const PasswordResetOTP = require('../models/PasswordResetOTP');
const emailTransporter = require('../config/email');

const OTP_EXPIRY = 5 * 60 * 1000;
const RESET_TOKEN_EXPIRY = 10 * 60 * 1000;
const RESEND_COOLDOWN = 60 * 1000;
const MAX_ATTEMPTS = 5;

const genericMessage =
    'If an active account exists with this email, an OTP will be sent.';

const hashOTP = (otp) => {
    return crypto
        .createHmac('sha256', process.env.JWT_SECRET)
        .update(otp)
        .digest('hex');
};

const hashResetToken = (token) => {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
};

// REQUEST EMAIL OTP
exports.requestPasswordReset = async (req, res, next) => {
    try {
        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        const user = await User.findOne({
            email,
            isActive: { $ne: false }
        });

        // Do not reveal whether an account exists.
        if (!user) {
            return res.status(200).json({
                success: true,
                message: genericMessage
            });
        }

        const existingOTP = await PasswordResetOTP.findOne({
            userId: user._id
        });

        if (
            existingOTP &&
            Date.now() - existingOTP.createdAt.getTime() < RESEND_COOLDOWN
        ) {
            return res.status(429).json({
                success: false,
                message: 'Please wait 60 seconds before requesting another OTP.'
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        await PasswordResetOTP.findOneAndUpdate(
            { userId: user._id },
            {
                userId: user._id,
                otpHash: hashOTP(otp),
                channel: 'email',
                destination: user.email,
                expiresAt: new Date(Date.now() + OTP_EXPIRY),
                attempts: 0,
                used: false,
                resetTokenHash: null
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        try {
            await emailTransporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: 'TruthLens Password Reset OTP',
                text: `Hello ${user.name},

Your TruthLens password reset OTP is: ${otp}

This OTP is valid for 5 minutes.

If you did not request a password reset, please ignore this email.

TruthLens Team`
            });
        } catch (emailError) {
            await PasswordResetOTP.deleteOne({
                userId: user._id
            });

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: genericMessage
        });

    } catch (error) {
        next(error);
    }
};

// VERIFY EMAIL OTP
exports.verifyResetOTP = async (req, res, next) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const otp = String(req.body.otp || '').trim();

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Enter a valid email and 6-digit OTP'
            });
        }

        const user = await User.findOne({
            email,
            isActive: { $ne: false }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        const otpRecord = await PasswordResetOTP.findOne({
            userId: user._id,
            channel: 'email',
            used: false
        });

        if (
            !otpRecord ||
            otpRecord.expiresAt.getTime() <= Date.now() ||
            otpRecord.attempts >= MAX_ATTEMPTS
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        otpRecord.attempts += 1;

        const submittedHash = hashOTP(otp);
        const storedHash = Buffer.from(otpRecord.otpHash, 'hex');
        const submittedBuffer = Buffer.from(submittedHash, 'hex');

        const isValid =
            storedHash.length === submittedBuffer.length &&
            crypto.timingSafeEqual(storedHash, submittedBuffer);

        if (!isValid) {
            if (otpRecord.attempts >= MAX_ATTEMPTS) {
                await PasswordResetOTP.deleteOne({
                    _id: otpRecord._id
                });
            } else {
                await otpRecord.save();
            }

            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');

        otpRecord.used = true;
        otpRecord.otpHash = 'USED';
        otpRecord.resetTokenHash = hashResetToken(resetToken);
        otpRecord.expiresAt = new Date(
            Date.now() + RESET_TOKEN_EXPIRY
        );

        await otpRecord.save();

        return res.status(200).json({
            success: true,
            message: 'OTP verified successfully',
            resetToken
        });

    } catch (error) {
        next(error);
    }
};

// RESET PASSWORD
exports.resetPassword = async (req, res, next) => {
    try {
        const { resetToken, newPassword } = req.body;

        if (!resetToken || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Reset token and new password are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 6 characters'
            });
        }

        const resetTokenHash = hashResetToken(resetToken);

        const otpRecord = await PasswordResetOTP.findOne({
            resetTokenHash,
            used: true,
            expiresAt: { $gt: new Date() }
        });

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired password reset session'
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const user = await User.findByIdAndUpdate(
            otpRecord.userId,
            { password: hashedPassword },
            { new: true }
        );

        if (!user) {
            await PasswordResetOTP.deleteOne({
                _id: otpRecord._id
            });

            return res.status(404).json({
                success: false,
                message: 'Account not found'
            });
        }

        // Remove the reset authorization after successful use.
        await PasswordResetOTP.deleteOne({
            _id: otpRecord._id
        });

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully. Please login with your new password.'
        });

    } catch (error) {
        next(error);
    }
};
