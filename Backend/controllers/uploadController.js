
const cloudinary = require('../config/cloudinary');

exports.uploadImage = async (req, res, next) => {
    try {
        // Check whether an image was received
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select an image to upload.'
            });
        }

        // Identify the uploader
        const uploaderTag = `uploaded_by_${req.user.id}`;

        // Upload image buffer to Cloudinary
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'truthlens/articles',
                    resource_type: 'image',

                    // Associate the image with its uploader
                    tags: [uploaderTag]
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(req.file.buffer);
        });

        // Send uploaded image details to frontend
        res.status(200).json({
            success: true,
            message: 'Image uploaded successfully.',
            image: {
                url: result.secure_url,
                publicId: result.public_id
            }
        });

    } catch (error) {
        next(error);
    }
};
