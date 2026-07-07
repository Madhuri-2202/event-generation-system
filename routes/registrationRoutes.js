const express = require('express');
const router = express.Router();
const {
  createRegistration,
  getUserRegistrations,
  cancelRegistration
} = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegistration, validateIdParam } = require('../middleware/validationMiddleware');

// All registration routes require authentication
router.use(protect);

// POST /api/registrations
router.post('/', validateRegistration, createRegistration);

// GET /api/registrations/user/:userId
router.get('/user/:userId', getUserRegistrations);

// DELETE /api/registrations/:id
router.delete('/:id', validateIdParam, cancelRegistration);

module.exports = router;
