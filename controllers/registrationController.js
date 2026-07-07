const Registration = require('../models/Registration');
const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Register a user for an event
 * @route   POST /api/registrations
 * @access  Private (Authenticated users)
 */
const createRegistration = asyncHandler(async (req, res) => {
  const { eventId } = req.body;
  const userId = req.user._id;

  // 1. Check if the event exists
  const event = await Event.findById(eventId);
  if (!event) {
    return errorResponse(res, 'Event not found', 404);
  }

  // 2. Check for duplicate registration
  const existingRegistration = await Registration.findOne({ userId, eventId });
  if (existingRegistration && existingRegistration.status === 'registered') {
    return errorResponse(res, 'You are already registered for this event', 400);
  }

  // 3. Atomically decrement seats to handle concurrency safely (prevent overselling)
  const updatedEvent = await Event.findOneAndUpdate(
    { _id: eventId, availableSeats: { $gt: 0 } },
    { $inc: { availableSeats: -1 } },
    { new: true }
  );

  if (!updatedEvent) {
    return errorResponse(res, 'No seats available for this event', 400);
  }

  try {
    let registration;

    // 4. Save registration (either reactivate cancelled one or create a new one)
    if (existingRegistration) {
      existingRegistration.status = 'registered';
      existingRegistration.registrationDate = new Date();
      registration = await existingRegistration.save();
    } else {
      registration = await Registration.create({
        userId,
        eventId,
        status: 'registered'
      });
    }

    return successResponse(res, 'Successfully registered for the event', registration, 201);
  } catch (error) {
    // Rollback seat reservation if database save fails
    await Event.findByIdAndUpdate(eventId, { $inc: { availableSeats: 1 } });
    throw error;
  }
});

/**
 * @desc    Get registrations for a specific user
 * @route   GET /api/registrations/user/:userId
 * @access  Private (Owner or Admin)
 */
const getUserRegistrations = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  // Only permit user to fetch their own registrations or admin
  if (req.user._id.toString() !== userId && req.user.role !== 'admin') {
    return errorResponse(res, 'Not authorized to view these registrations', 403);
  }

  const registrations = await Registration.find({ userId })
    .populate('eventId', 'title description date time location category')
    .sort({ registrationDate: -1 });

  return successResponse(res, 'User registrations retrieved successfully', registrations, 200);
});

/**
 * @desc    Cancel a registration
 * @route   DELETE /api/registrations/:id
 * @access  Private (Owner or Admin)
 */
const cancelRegistration = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.params.id);

  if (!registration) {
    return errorResponse(res, 'Registration record not found', 404);
  }

  // Only allow owner of registration or admin to cancel
  if (registration.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return errorResponse(res, 'Not authorized to cancel this registration', 403);
  }

  if (registration.status === 'cancelled') {
    return errorResponse(res, 'Registration is already cancelled', 400);
  }

  // Update registration status to cancelled
  registration.status = 'cancelled';
  await registration.save();

  // Atomically increment available seats back in the event
  await Event.findByIdAndUpdate(registration.eventId, { $inc: { availableSeats: 1 } });

  return successResponse(res, 'Registration cancelled successfully', registration, 200);
});

module.exports = {
  createRegistration,
  getUserRegistrations,
  cancelRegistration
};
