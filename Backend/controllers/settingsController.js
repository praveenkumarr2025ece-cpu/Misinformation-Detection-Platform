
const User = require('../models/User');

// 1. Get user settings
exports.getSettings = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id)
            .select('preferences');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: user.preferences
        });

    } catch (error) {
        next(error);
    }
};


// 2. Update user settings
exports.updateSettings = async (req, res, next) => {
    try {
        const { notifications, darkMode } = req.body;

        if (
            typeof notifications !== 'boolean' ||
            typeof darkMode !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Valid notification and dark mode preferences are required'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                $set: {
                    'preferences.notifications': notifications,
                    'preferences.darkMode': darkMode
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select('preferences');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Settings updated successfully',
            data: user.preferences
        });

    } catch (error) {
        next(error);
    }
};
