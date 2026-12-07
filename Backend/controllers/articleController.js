
const Article = require('../models/Article');
const cloudinary = require('../config/cloudinary');

// Validate that an image belongs to the logged-in user
const validateCloudinaryImage = async (imageUrl, publicId, userId) => {
    try {
        if (!imageUrl || !publicId) {
            return false;
        }

        // Only allow images from our article folder
        if (!publicId.startsWith('truthlens/articles/')) {
            return false;
        }

        // Fetch image details directly from Cloudinary
        const result = await cloudinary.api.resource(
            publicId,
            {
                resource_type: 'image'
            }
        );

        // Check uploader ownership
        const uploaderTag = `uploaded_by_${userId}`;

        const belongsToUser = result.tags?.includes(uploaderTag);

        // Also verify that the supplied URL matches Cloudinary
        const validUrl = result.secure_url === imageUrl;

        return belongsToUser && validUrl;

    } catch (error) {
        console.error(
            'CLOUDINARY IMAGE VALIDATION ERROR:',
            error.message
        );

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
            console.error('Cloudinary image deletion failed:', result);
        } else {
            console.log('Cloudinary image deleted:', publicId);
        }

    } catch (error) {
        console.error(
            'CLOUDINARY DELETE ERROR:',
            error.message
        );
    }
};


// 1. Get all articles

// Get articles submitted by normal users only (admin-only endpoint)
exports.getArticles = async (req, res, next) => {
    try {
        const articles = await Article.find()
            .populate({
                path: 'userId',
                select: 'name email role',
                match: { role: 'user' }
            })
            .sort({ submittedAt: -1 });

        // Remove articles whose submitter is not a normal user
        const userArticles = articles.filter(
            article => article.userId !== null
        );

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

        // Image URL and public ID must be supplied together
        if (
            Boolean(imageUrl) !== Boolean(imagePublicId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid image details.'
            });
        }

        // Verify ownership of a newly uploaded image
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
        const {
            title,
            content,
            source,
            imageUrl,
            imagePublicId
        } = req.body;

        // Find the article and verify ownership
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

        // Validate image details when image fields are being changed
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

            // Both values must be supplied together
            if (
                Boolean(nextImageUrl) !== Boolean(nextPublicId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid image details.'
                });
            }

            // Allow the existing image to remain unchanged.
            // This also supports older images uploaded before ownership tags.
            const imageUnchanged =
                nextImageUrl === (existingArticle.imageUrl || '') &&
                nextPublicId === (existingArticle.imagePublicId || '');

            // Verify ownership only when attaching a different image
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

        // Update MongoDB first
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

        // Delete old image only after MongoDB update succeeds
        const oldPublicId = existingArticle.imagePublicId;
        const newPublicId = updatedArticle.imagePublicId;

        if (
            oldPublicId &&
            oldPublicId !== newPublicId
        ) {
            await deleteCloudinaryImage(oldPublicId);
        }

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
