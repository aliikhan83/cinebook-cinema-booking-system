const Screening = require('../models/Screening');
const Movie = require('../models/Movie');

async function getScreenings(req, res, next) {
  try {
    const filter = {};
    if (req.query.movieId) {
      filter.movie = req.query.movieId;
    }

    const screenings = await Screening.find(filter)
      .populate('movie')
      .sort({ startTime: 1 });
    return res.json(screenings);
  } catch (err) {
    return next(err);
  }
}

async function getScreeningById(req, res, next) {
  try {
    const screening = await Screening.findById(req.params.id).populate('movie');
    if (!screening) {
      return res.status(404).json({ message: 'Screening not found.' });
    }
    return res.json(screening);
  } catch (err) {
    return next(err);
  }
}

async function createScreening(req, res, next) {
  try {
    const { movie, hallName, startTime, ticketPrice, rows, seatsPerRow } = req.body;
    const movieExists = await Movie.findById(movie);
    if (!movieExists) {
      return res.status(404).json({ message: 'Referenced movie does not exist.' });
    }

    const screening = await Screening.create({
      movie,
      hallName,
      startTime,
      ticketPrice: Number(ticketPrice),
      rows: rows ? Number(rows) : 6,
      seatsPerRow: seatsPerRow ? Number(seatsPerRow) : 8
    });

    const populated = await Screening.findById(screening._id).populate('movie');
    return res.status(201).json(populated);
  } catch (err) {
    return next(err);
  }
}

async function updateScreening(req, res, next) {
  try {
    const { hallName, startTime, ticketPrice } = req.body;
    const updates = {};
    if (hallName !== undefined) updates.hallName = hallName;
    if (startTime !== undefined) updates.startTime = startTime;
    if (ticketPrice !== undefined) updates.ticketPrice = Number(ticketPrice);

    const screening = await Screening.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate('movie');

    if (!screening) {
      return res.status(404).json({ message: 'Screening not found.' });
    }
    return res.json(screening);
  } catch (err) {
    return next(err);
  }
}

async function deleteScreening(req, res, next) {
  try {
    const screening = await Screening.findByIdAndDelete(req.params.id);
    if (!screening) {
      return res.status(404).json({ message: 'Screening not found.' });
    }
    return res.json({ message: 'Screening deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getScreenings,
  getScreeningById,
  createScreening,
  updateScreening,
  deleteScreening
};
