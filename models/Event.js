const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please add a description']
    },
    date: {
      type: Date,
      required: [true, 'Please add a date']
    },
    time: {
      type: String,
      required: [true, 'Please add a time']
    },
    location: {
      type: String,
      required: [true, 'Please add a location']
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    category: {
      type: String,
      required: [true, 'Please add a category']
    },
    availableSeats: {
      type: Number,
      required: [true, 'Please add available seats'],
      min: [0, 'Available seats cannot be negative']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Event', EventSchema);
