const Movie = require('../models/Movie');
const Screening = require('../models/Screening');

async function getMovies(req, res, next) {
  try {
    const { search, genre, type } = req.query;
    const filter = { active: true };

    if (genre && genre !== 'All') {
      filter.genre = genre;
    }
    if (type && type !== 'All') {
      filter.type = type;
    }
    // search by title
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const movies = await Movie.find(filter).sort({ createdAt: -1 });
    return res.json(movies);
  } catch (err) {
    return next(err);
  }
}

async function getMovieById(req, res, next) {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie or show not found.' });
    }
    const screenings = await Screening.find({ movie: movie._id }).sort({ startTime: 1 });
    return res.json({ movie, screenings });
  } catch (err) {
    return next(err);
  }
}

async function createMovie(req, res, next) {
  try {
    const { title, type, genre, durationMins, rating, language, description, posterColor } = req.body;
    const movie = await Movie.create({
      title,
      type: type || 'Cinema',
      genre,
      durationMins: Number(durationMins),
      rating: rating || '12A',
      language: language || 'English',
      description,
      posterColor: posterColor || '#1e3a5f'
    });
    return res.status(201).json(movie);
  } catch (err) {
    return next(err);
  }
}

async function updateMovie(req, res, next) {
  try {
    const allowedFields = [
      'title',
      'type',
      'genre',
      'durationMins',
      'rating',
      'language',
      'description',
      'posterColor',
      'active'
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const movie = await Movie.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!movie) {
      return res.status(404).json({ message: 'Movie or show not found.' });
    }
    return res.json(movie);
  } catch (err) {
    return next(err);
  }
}

async function deleteMovie(req, res, next) {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie or show not found.' });
    }
    await Screening.deleteMany({ movie: movie._id });
    return res.json({ message: 'Movie and associated screenings deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie
};
