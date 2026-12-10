
const Article = require('../models/Article');
const Notification = require('../models/Notification');
const cloudinary = require('../config/cloudinary');
const logger = require('../lib/logger');

// Validate that an image belongs to the logged-in user
const validateCloudinaryImage = async (imageUrl, publicId, userId) => {
    try {
        if (!imageUrl || !publicId) {
            return false;
        }

        if (!publicId.startsWith('truthlens/articles/')) {
            return false;
        }

        const result = await cloudinary.api.resource(
            publicId,
            {
                resource_type: 'image'
            }
        );

        const uploaderTag = `uploaded_by_${userId}`;
        const belongsToUser = result.tags?.includes(uploaderTag);
        const validUrl = result.secure_url === imageUrl;

        return belongsToUser && validUrl;

    } catch (error) {
        logger.error({
            message: 'Cloudinary image validation failed',
            errorMessage: error.message,
            userId
        });

        return false;
    }
};


// Delete an image from Cloudinary safely
const deleteCloudinaryImage = async (publicId) => {
    try {
        if (
            !publicId ||
            !publicId.startsWith('truthlens/articles/')
        ) {
            return;
        }

        const result = await cloudinary.uploader.destroy(
            publicId,
            {
                resource_type: 'image'
            }
        );

        if (result.result !== 'ok' && result.result !== 'not found') {
            logger.warn({
                message: 'Cloudinary image deletion unsuccessful',
                publicId,
                result
            });
        } else {
            logger.info({
                message: 'Cloudinary image deleted',
                publicId
            });
        }

    } catch (error) {
        logger.error({
            message: 'Cloudinary image deletion failed',
            publicId,
            errorMessage: error.message
        });
    }
};


// 1. Get all articles
// Admin-only endpoint
exports.getArticles = async (req, res, next) => {
    try {
        const articles = await Article.find()
            .populate({
                path: 'userId',
                select: 'name email role',
                match: { role: 'user' }
            })
            .sort({ submittedAt: -1 });

        const userArticles = articles.filter(
            article => article.userId !== null
        );

        logger.info({
            message: 'Admin fetched submitted articles',
            adminId: req.user.id,
            count: userArticles.length
        });

        res.status(200).json({
            success: true,
            data: userArticles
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
        const {
            title,
            content,
            source,
            imageUrl,
            imagePublicId
        } = req.body;

        if (!title || !content || !source) {
            return res.status(400).json({
                success: false,
                message: 'Title, content and source are required'
            });
        }

        if (
            Boolean(imageUrl) !== Boolean(imagePublicId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid image details.'
            });
        }

        if (imagePublicId) {
            const validImage = await validateCloudinaryImage(
                imageUrl,
                imagePublicId,
                req.user.id
            );

            if (!validImage) {
                return res.status(403).json({
                    success: false,
                    message: 'Invalid image or you are not authorized to use this image.'
                });
            }
        }

        const article = await Article.create({
            title,
            content,
            source,
            imageUrl: imageUrl || '',
            imagePublicId: imagePublicId || '',
            userId: req.user.id,
            status: 'Pending'
        });

        logger.info({
            message: 'New article submitted',
            articleId: article._id.toString(),
            userId: req.user.id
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
// Users cannot change verification status.
exports.updateArticle = async (req, res, next) => {
    try {
        const {
            title,
            content,
            source,
            imageUrl,
            imagePublicId
        } = req.body;

        const existingArticle = await Article.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!existingArticle) {
            return res.status(404).json({
                success: false,
                message: 'Article not found or you are not authorized to update it'
            });
        }

        const updateFields = {};

        if (title !== undefined) updateFields.title = title;
        if (content !== undefined) updateFields.content = content;
        if (source !== undefined) updateFields.source = source;

        if (imageUrl !== undefined) {
            updateFields.imageUrl = imageUrl;
        }

        if (imagePublicId !== undefined) {
            updateFields.imagePublicId = imagePublicId;
        }

        const imageFieldsProvided =
            imageUrl !== undefined || imagePublicId !== undefined;

        if (imageFieldsProvided) {
            const nextImageUrl =
                imageUrl !== undefined
                    ? imageUrl
                    : existingArticle.imageUrl || '';

            const nextPublicId =
                imagePublicId !== undefined
                    ? imagePublicId
                    : existingArticle.imagePublicId || '';

            if (
                Boolean(nextImageUrl) !== Boolean(nextPublicId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid image details.'
                });
            }

            const imageUnchanged =
                nextImageUrl === (existingArticle.imageUrl || '') &&
                nextPublicId === (existingArticle.imagePublicId || '');

            if (nextPublicId && !imageUnchanged) {
                const validImage = await validateCloudinaryImage(
                    nextImageUrl,
                    nextPublicId,
                    req.user.id
                );

                if (!validImage) {
                    return res.status(403).json({
                        success: false,
                        message: 'Invalid image or you are not authorized to use this image.'
                    });
                }
            }
        }

        const updatedArticle = await Article.findOneAndUpdate(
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

        if (!updatedArticle) {
            return res.status(404).json({
                success: false,
                message: 'Article not found or you are not authorized to update it'
            });
        }

        const oldPublicId = existingArticle.imagePublicId;
        const newPublicId = updatedArticle.imagePublicId;

        if (
            oldPublicId &&
            oldPublicId !== newPublicId
        ) {
            await deleteCloudinaryImage(oldPublicId);
        }

        logger.info({
            message: 'Article updated successfully',
            articleId: updatedArticle._id.toString(),
            userId: req.user.id
        });

        res.status(200).json({
            success: true,
            message: 'Article updated successfully',
            data: updatedArticle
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

        if (article.imagePublicId) {
            await deleteCloudinaryImage(article.imagePublicId);
        }

        logger.info({
            message: 'Article deleted successfully',
            articleId: article._id.toString(),
            userId: req.user.id
        });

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

        logger.info({
            message: 'Admin verified article',
            articleId: article._id.toString(),
            adminId: req.user.id,
            status
        });

        // Create a notification for the article owner
        try {
            const notification = await Notification.create({
                userId: article.userId,
                title: 'Article verification completed',
                message: `Your article "${article.title}" has been marked as ${status}.`,
                type: status === 'Verified' ? 'Success' : 'Warning'
            });

            const io = req.app.get('io');

            if (io) {
                io.to(`user_${article.userId.toString()}`)
                    .emit('newNotification', notification);

                logger.info({
                    message: 'Real-time notification sent',
                    userId: article.userId.toString(),
                    articleId: article._id.toString()
                });
            }

        } catch (notificationError) {
            logger.error({
                message: 'Notification creation or delivery failed',
                articleId: article._id.toString(),
                errorMessage: notificationError.message,
                stack: notificationError.stack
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
