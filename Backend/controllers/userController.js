
const User = require('../models/User');
const Article = require('../models/Article');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Escape special characters in search input
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// GET ALL USERS + SEARCH + ARTICLE COUNTS
exports.getUsers = async (req, res, next) => {
    try {
        const { search } = req.query;

        const filter = {
            role: { $ne: 'admin' }
        };

        if (search && search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                'i'
            );

            filter.$or = [
                { name: searchRegex },
                { email: searchRegex }
            ];
        }

        const users = await User.find(filter)
            .select('-password')
            .sort({ createdAt: -1 })
            .lean();

        // Count articles only when userId exists and is not null
        const articleCounts = await Article.aggregate([
            {
                $match: {
                    userId: {
                        $exists: true,
                        $ne: null
                    }
                }
            },
            {
                $group: {
                    _id: '$userId',
                    count: { $sum: 1 }
                }
            }
        ]);

        const countMap = {};

        articleCounts.forEach((item) => {
            if (item._id !== null && item._id !== undefined) {
                countMap[String(item._id)] = item.count;
            }
        });

        const usersWithArticleCounts = users.map((user) => ({
            ...user,
            articleCount: countMap[String(user._id)] || 0
        }));

        res.status(200).json({
            success: true,
            totalUsers: usersWithArticleCounts.length,
            data: usersWithArticleCounts
        });

    } catch (err) {
        next(err);
    }
};

// GET USER BY ID + ARTICLE COUNT
exports.getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .lean();

        if (!user || user.role === 'admin') {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const articleCount = await Article.countDocuments({
            userId: user._id
        });

        res.status(200).json({
            success: true,
            data: {
                ...user,
                articleCount
            }
        });

    } catch (err) {
        next(err);
    }
};

// CREATE USER (ADMIN CRUD)
exports.createUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: 'user',
            isActive: true
        });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (err) {
        next(err);
    }
};

// UPDATE USER DETAILS (ADMIN CRUD)
exports.updateUser = async (req, res, next) => {
    try {
        const { name, email, password, preferences } = req.body;

        const updateData = {};

        if (name !== undefined) updateData.name = name;

        if (email !== undefined) {
            updateData.email = email.trim().toLowerCase();
        }

        if (preferences !== undefined) {
            updateData.preferences = preferences;
        }

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: { $ne: 'admin' }
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: user
        });

    } catch (err) {
        next(err);
    }
};

// ACTIVATE / DEACTIVATE USER
exports.updateUserStatus = async (req, res, next) => {
    try {
        const { isActive } = req.body;

        if (typeof isActive !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isActive must be true or false'
            });
        }

        if (req.user.id === req.params.id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot deactivate your own account'
            });
        }

        const user = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: { $ne: 'admin' }
            },
            { isActive },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: isActive
                ? 'User account activated successfully'
                : 'User account deactivated successfully',
            data: user
        });

    } catch (err) {
        next(err);
    }
};

// DELETE USER
exports.deleteUser = async (req, res, next) => {
    try {
        if (req.user.id === req.params.id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        const user = await User.findOneAndDelete({
            _id: req.params.id,
            role: { $ne: 'admin' }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (err) {
        next(err);
    }
};

// REGISTER USER
exports.registerUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: 'user',
            isActive: true
        });

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        next(err);
    }
};

// LOGIN USER
exports.loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated. Please contact the administrator.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role || 'user'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role || 'user'
            }
        });

    } catch (err) {
        next(err);
    }
};
