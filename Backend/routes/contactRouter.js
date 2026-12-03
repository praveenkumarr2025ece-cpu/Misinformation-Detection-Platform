
const express = require('express');

const {
    createContact,
    getContacts,
    getContactById,
    updateContactStatus,
    deleteContact
} = require('../controllers/contactController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const contactRouter = express.Router();

// Public route - anyone can submit a message
contactRouter.post('/', createContact);

// Admin-only routes
contactRouter.get(
    '/',
    authMiddleware,
    adminMiddleware,
    getContacts
);

contactRouter.get(
    '/:id',
    authMiddleware,
    adminMiddleware,
    getContactById
);

contactRouter.put(
    '/:id/status',
    authMiddleware,
    adminMiddleware,
    updateContactStatus
);

contactRouter.delete(
    '/:id',
    authMiddleware,
    adminMiddleware,
    deleteContact
);

module.exports = contactRouter;
