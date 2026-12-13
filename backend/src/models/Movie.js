const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120
    },
    type: {
      type: String,
      enum: ['Cinema', 'Theatre'],
      default: 'Cinema'
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true
    },
    durationMins: {
      type: Number,
      required: true,
      min: 20,
      max: 360
    },
    rating: {
      type: String,
      enum: ['U', 'PG', '12A', '15', '18'],
      default: '12A'
    },
    language: {
      type: String,
      default: 'English'
    },
    description: {
      type: String,
      required: true,
      maxlength: 600
    },
    posterColor: {
      type: String,
      default: '#1e3a5f'
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
