const mongoose = require('mongoose');

const screeningSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true
    },
    hallName: {
      type: String,
      required: true,
      trim: true
    },
    startTime: {
      type: Date,
      required: true
    },
    ticketPrice: {
      type: Number,
      required: true,
      min: 1
    },
    rows: {
      type: Number,
      default: 6,
      min: 3,
      max: 12
    },
    seatsPerRow: {
      type: Number,
      default: 8,
      min: 4,
      max: 14
    },
    bookedSeats: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Screening', screeningSchema);
