
const Article = require('../models/Article');

// 1. Get all articles
exports.getArticles = async (req, res, next) => {
    try {
        const articles = await Article.find()
            .sort({ submittedAt: -1 });

        res.status(200).json({
            success: true,
            data: articles
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get article by ID
exports.getArticleById = async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        res.status(200).json({
            success: true,
            data: article
        });

    } catch (error) {
        next(error);
    }
};


// 3. Create a new article
exports.createArticle = async (req, res, next) => {
    try {
        const { title, content, source } = req.body;

        if (!title || !content || !source) {
            return res.status(400).json({
                success: false,
                message: 'Title, content and source are required'
            });
        }

        const article = await Article.create({
            title,
            content,
            source,
            userId: req.user.id,
            status: 'Pending'
        });

        res.status(201).json({
            success: true,
            message: 'Article submitted successfully. Waiting for admin verification.',
            data: article
        });

    } catch (error) {
        next(error);
    }
};


// 4. Get articles submitted by logged-in user
exports.getMyArticles = async (req, res, next) => {
    try {
        const articles = await Article.find({
            userId: req.user.id
        }).sort({ submittedAt: -1 });

        res.status(200).json({
            success: true,
            count: articles.length,
            data: articles
        });

    } catch (error) {
        next(error);
    }
};


// 5. Update an article
// Users can edit their own content, but CANNOT change verification status.
exports.updateArticle = async (req, res, next) => {
    try {
        const { title, content, source } = req.body;

        const updateFields = {};

        if (title !== undefined) updateFields.title = title;
        if (content !== undefined) updateFields.content = content;
        if (source !== undefined) updateFields.source = source;

        const article = await Article.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                $set: updateFields
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found or you are not authorized to update it'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Article updated successfully',
            data: article
        });

    } catch (error) {
        next(error);
    }
};


// 6. Delete an article
exports.deleteArticle = async (req, res, next) => {
    try {
        const article = await Article.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found or you are not authorized to delete it'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Article deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};


// 7. Admin verifies an article
exports.verifyArticle = async (req, res, next) => {
    try {
        const { status, verificationRemarks } = req.body;

        const allowedStatuses = ['Verified', 'Fake News'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be Verified or Fake News'
            });
        }

        const article = await Article.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    status,
                    verificationRemarks: verificationRemarks || '',
                    verifiedBy: req.user.id,
                    verifiedAt: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Article verification completed successfully',
            data: article
        });

    } catch (error) {
        next(error);
    }
};
