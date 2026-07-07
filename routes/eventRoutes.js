const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');
const { validateEvent, validateIdParam } = require('../middleware/validationMiddleware');

// All event routes require authentication
router.use(protect);

router
  .route('/')
  .get(getEvents)
  .post(validateEvent, createEvent);

router
  .route('/:id')
  .get(validateIdParam, getEventById)
  .put(validateIdParam, validateEvent, updateEvent)
  .delete(validateIdParam, deleteEvent);

module.exports = router;
