
const Article = require('../models/Article');
const User = require('../models/User');

// ==========================================
// NORMAL USER REPORT SUMMARY
// ==========================================

const getReportSummary = async (req, res, next) => {
    try {

        // Get only the logged-in user's articles
        const userFilter = {
            userId: req.user.id
        };

        // Count articles by status
        const totalArticles = await Article.countDocuments(userFilter);

        const pendingArticles = await Article.countDocuments({
            ...userFilter,
            status: 'Pending'
        });

        const verifiedArticles = await Article.countDocuments({
            ...userFilter,
            status: 'Verified'
        });

        const fakeArticles = await Article.countDocuments({
            ...userFilter,
            status: 'Fake News'
        });

        const reviewArticles = await Article.countDocuments({
            ...userFilter,
            status: 'Under Review'
        });

        // Get the user's five most recent articles
        const recentArticles = await Article.find(userFilter)
            .sort({ submittedAt: -1 })
            .limit(5)
            .select('title status submittedAt')
            .lean();

        res.status(200).json({
            success: true,
            data: {
                totalArticles,
                pendingArticles,
                verifiedArticles,
                fakeArticles,
                reviewArticles,

                chartData: [
                    {
                        name: 'Pending',
                        value: pendingArticles
                    },
                    {
                        name: 'Verified',
                        value: verifiedArticles
                    },
                    {
                        name: 'Fake News',
                        value: fakeArticles
                    },
                    {
                        name: 'Under Review',
                        value: reviewArticles
                    }
                ],

                recentArticles
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// ADMIN DASHBOARD SUMMARY
// ==========================================

const getAdminDashboardSummary = async (req, res, next) => {
    try {

        // Get all dashboard statistics
        const [
            totalUsers,
            totalArticles,
            pendingArticles,
            verifiedArticles,
            fakeArticles,
            reviewArticles
        ] = await Promise.all([

            User.countDocuments(),

            Article.countDocuments(),

            Article.countDocuments({
                status: 'Pending'
            }),

            Article.countDocuments({
                status: 'Verified'
            }),

            Article.countDocuments({
                status: 'Fake News'
            }),

            Article.countDocuments({
                status: 'Under Review'
            })

        ]);

        // Get the six most recent articles from all users
        const recentArticles = await Article.find()
            .sort({ submittedAt: -1 })
            .limit(6)
            .select('title source status submittedAt userId')
            .populate('userId', 'name email')
            .lean();

        // Send admin dashboard data
        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalArticles,
                pendingArticles,
                verifiedArticles,
                fakeArticles,
                reviewArticles,
                recentArticles
            }
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getReportSummary,
    getAdminDashboardSummary
};
