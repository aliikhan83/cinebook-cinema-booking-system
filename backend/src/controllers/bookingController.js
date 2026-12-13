const Booking = require('../models/Booking');
const Screening = require('../models/Screening');
const {
  validateSeatSelection,
  calculateBookingTotal,
  generateBookingRef
} = require('../services/seatService');

function emitSeatUpdate(req, screening) {
  const io = req.app.get('io');
  const lockManager = req.app.get('lockManager');
  const screeningId = screening._id.toString();

  if (lockManager) {
    lockManager.releaseBookedSeats(screeningId, screening.bookedSeats);
  }
  if (io) {
    io.to(`screening:${screeningId}`).emit('seats-updated', {
      screeningId,
      bookedSeats: screening.bookedSeats
    });
    if (lockManager) {
      io.to(`screening:${screeningId}`).emit('room-state', lockManager.getRoomState(screeningId));
    }
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate({
        path: 'screening',
        populate: { path: 'movie' }
      })
      .sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (err) {
    return next(err);
  }
}

async function getAllBookings(req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email role')
      .populate({
        path: 'screening',
        populate: { path: 'movie' }
      })
      .sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (err) {
    return next(err);
  }
}

async function createBooking(req, res, next) {
  try {
    const { screeningId, seats } = req.body;
    const screening = await Screening.findById(screeningId);
    if (!screening) {
      return res.status(404).json({ message: 'Screening not found.' });
    }

    const check = validateSeatSelection(seats, screening);
    if (!check.valid) {
      return res.status(400).json({ message: check.reason });
    }

    // make sure none of the seats got booked at the same time
    const updatedScreening = await Screening.findOneAndUpdate(
      {
        _id: screening._id,
        bookedSeats: { $nin: check.seats }
      },
      {
        $push: { bookedSeats: { $each: check.seats } }
      },
      { new: true }
    );

    if (!updatedScreening) {
      return res.status(409).json({
        message: 'One or more selected seats were just booked by another customer.'
      });
    }

    const totalPrice = calculateBookingTotal(check.seats, screening.ticketPrice);
    const booking = await Booking.create({
      bookingRef: generateBookingRef(),
      user: req.user._id,
      screening: screening._id,
      seats: check.seats,
      totalPrice,
      status: 'confirmed'
    });

    emitSeatUpdate(req, updatedScreening);

    const populated = await Booking.findById(booking._id).populate({
      path: 'screening',
      populate: { path: 'movie' }
    });

    return res.status(201).json(populated);
  } catch (err) {
    return next(err);
  }
}

async function updateBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorised to modify this booking.' });
    }

    const { seats: newSeats } = req.body;
    if (!Array.isArray(newSeats) || newSeats.length === 0) {
      return res.status(400).json({ message: 'Updated seats list is required.' });
    }

    const screening = await Screening.findById(booking.screening);
    if (!screening) {
      return res.status(404).json({ message: 'Associated screening not found.' });
    }

    // Temporarily exclude the booking's own current seats from conflict checking
    const otherBookedSeats = screening.bookedSeats.filter((s) => !booking.seats.includes(s));
    const check = validateSeatSelection(newSeats, {
      rows: screening.rows,
      seatsPerRow: screening.seatsPerRow,
      bookedSeats: otherBookedSeats
    });

    if (!check.valid) {
      return res.status(400).json({ message: check.reason });
    }

    screening.bookedSeats = [...otherBookedSeats, ...check.seats];
    await screening.save();

    booking.seats = check.seats;
    booking.totalPrice = calculateBookingTotal(check.seats, screening.ticketPrice);
    await booking.save();

    emitSeatUpdate(req, screening);

    const populated = await Booking.findById(booking._id).populate({
      path: 'screening',
      populate: { path: 'movie' }
    });

    return res.json(populated);
  } catch (err) {
    return next(err);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorised to cancel this booking.' });
    }

    const screening = await Screening.findByIdAndUpdate(
      booking.screening,
      { $pull: { bookedSeats: { $in: booking.seats } } },
      { new: true }
    );

    await Booking.findByIdAndDelete(booking._id);

    if (screening) {
      emitSeatUpdate(req, screening);
    }

    return res.json({ message: 'Booking cancelled and seats released.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getMyBookings,
  getAllBookings,
  createBooking,
  updateBooking,
  cancelBooking
};
