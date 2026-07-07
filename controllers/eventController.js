const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Get all events
 * @route   GET /api/events
 * @access  Private
 */
const getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().populate('organizer', 'name email');
  return successResponse(res, 'Events retrieved successfully', events, 200);
});

/**
 * @desc    Get single event by ID
 * @route   GET /api/events/:id
 * @access  Private
 */
const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('organizer', 'name email');

  if (!event) {
    return errorResponse(res, 'Event not found', 404);
  }

  return successResponse(res, 'Event details retrieved successfully', event, 200);
});

/**
 * @desc    Create a new event
 * @route   POST /api/events
 * @access  Private (Admins or Organizers)
 */
const createEvent = asyncHandler(async (req, res) => {
  const { title, description, date, time, location, category, availableSeats } = req.body;

  const event = await Event.create({
    title,
    description,
    date,
    time,
    location,
    category,
    availableSeats,
    organizer: req.user._id
  });

  return successResponse(res, 'Event created successfully', event, 201);
});

/**
 * @desc    Update an event
 * @route   PUT /api/events/:id
 * @access  Private (Organizer or Admin)
 */
const updateEvent = asyncHandler(async (req, res) => {
  let event = await Event.findById(req.params.id);

  if (!event) {
    return errorResponse(res, 'Event not found', 404);
  }

  // Make sure user is event organizer or admin
  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return errorResponse(res, 'Not authorized to update this event', 403);
  }

  // Update event
  event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  return successResponse(res, 'Event updated successfully', event, 200);
});

/**
 * @desc    Delete an event
 * @route   DELETE /api/events/:id
 * @access  Private (Organizer or Admin)
 */
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return errorResponse(res, 'Event not found', 404);
  }

  // Make sure user is event organizer or admin
  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return errorResponse(res, 'Not authorized to delete this event', 403);
  }

  await Event.findByIdAndDelete(req.params.id);

  return successResponse(res, 'Event deleted successfully', null, 200);
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};
