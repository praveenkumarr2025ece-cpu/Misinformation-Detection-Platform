
const Contact = require('../models/Contact');
const logger = require('../lib/logger');

// 1. Submit a contact message
exports.createContact = async (req, res, next) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const contact = await Contact.create({
            name,
            email,
            subject,
            message
        });

        logger.info({
            message: 'New contact message submitted',
            contactId: contact._id.toString()
        });

        res.status(201).json({
            success: true,
            message: 'Contact message submitted successfully',
            data: contact
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get all contact messages
exports.getContacts = async (req, res, next) => {
    try {
        const contacts = await Contact.find()
            .sort({ createdAt: -1 });

        logger.info({
            message: 'Contact messages fetched',
            count: contacts.length,
            adminId: req.user?.id
        });

        res.status(200).json({
            success: true,
            count: contacts.length,
            data: contacts
        });

    } catch (error) {
        next(error);
    }
};


// 3. Get contact message by ID
exports.getContactById = async (req, res, next) => {
    try {
        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact message not found'
            });
        }

        res.status(200).json({
            success: true,
            data: contact
        });

    } catch (error) {
        next(error);
    }
};


// 4. Update contact message status
exports.updateContactStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        if (!['Pending', 'Resolved'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact message not found'
            });
        }

        logger.info({
            message: 'Contact status updated',
            contactId: contact._id.toString(),
            status,
            adminId: req.user?.id
        });

        res.status(200).json({
            success: true,
            message: 'Contact status updated successfully',
            data: contact
        });

    } catch (error) {
        next(error);
    }
};


// 5. Delete contact message
exports.deleteContact = async (req, res, next) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact message not found'
            });
        }

        logger.info({
            message: 'Contact message deleted',
            contactId: contact._id.toString(),
            adminId: req.user?.id
        });

        res.status(200).json({
            success: true,
            message: 'Contact message deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};
