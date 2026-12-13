require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB } = require('./config/db');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Screening = require('./models/Screening');

async function seedIfEmpty() {
  const movieCount = await Movie.countDocuments();
  if (movieCount > 0) {
    return;
  }

  console.log('Seeding initial CineBook users, movies, theatre shows, and screenings...');

  const existingAdmin = await User.findOne({ email: 'admin@cinebook.local' });
  if (!existingAdmin) {
    await User.create({
      name: 'Cinema Staff Admin',
      email: 'admin@cinebook.local',
      passwordHash: await bcrypt.hash('Admin123!', 10),
      role: 'admin'
    });
  }

  const existingCustomer = await User.findOne({ email: 'alex@cinebook.local' });
  if (!existingCustomer) {
    await User.create({
      name: 'Alex Morgan',
      email: 'alex@cinebook.local',
      passwordHash: await bcrypt.hash('User123!', 10),
      role: 'customer'
    });
  }

  const movies = await Movie.insertMany([
    {
      title: 'Dune: Part Two',
      type: 'Cinema',
      genre: 'Sci-Fi',
      durationMins: 166,
      rating: '12A',
      language: 'English',
      description:
        'Paul Atreides unites with the Fremen on Arrakis while facing impossible choices between love and the fate of the known universe.',
      posterColor: '#8c4a1c'
    },
    {
      title: 'Oppenheimer',
      type: 'Cinema',
      genre: 'Drama',
      durationMins: 180,
      rating: '15',
      language: 'English',
      description:
        'The story of physicist J. Robert Oppenheimer and his pivotal role in leading the Manhattan Project during World War II.',
      posterColor: '#2d3748'
    },
    {
      title: 'Hamlet (Live Stage)',
      type: 'Theatre',
      genre: 'Classic Theatre',
      durationMins: 155,
      rating: '12A',
      language: 'English',
      description:
        'A contemporary Royal Theatre staging of Shakespeare’s tragedy of grief, loyalty, and political intrigue in Elsinore.',
      posterColor: '#5c1d2e'
    },
    {
      title: 'Interstellar (IMAX Revival)',
      type: 'Cinema',
      genre: 'Sci-Fi',
      durationMins: 169,
      rating: '12A',
      language: 'English',
      description:
        'A team of explorers travel through a wormhole near Saturn in search of a new habitable home for humanity.',
      posterColor: '#1b365d'
    },
    {
      title: 'The Phantom of the Opera',
      type: 'Theatre',
      genre: 'Musical',
      durationMins: 150,
      rating: 'PG',
      language: 'English',
      description:
        'Live orchestral musical following a mysterious masked composer beneath the Paris Opera House and a gifted young soprano.',
      posterColor: '#3b2449'
    },
    {
      title: 'Spider-Man: Across the Spider-Verse',
      type: 'Cinema',
      genre: 'Animation',
      durationMins: 140,
      rating: 'PG',
      language: 'English',
      description:
        'Miles Morales journeys across the multiverse and encounters a society of Spider-People charged with protecting its existence.',
      posterColor: '#8a1c30'
    }
  ]);

  const now = new Date();
  const makeDate = (daysAhead, hour, minute) => {
    const d = new Date(now);
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  await Screening.insertMany([
    {
      movie: movies[0]._id,
      hallName: 'Screen 1 (IMAX)',
      startTime: makeDate(0, 18, 30),
      ticketPrice: 12.5,
      rows: 6,
      seatsPerRow: 8,
      bookedSeats: ['B4', 'B5', 'C4', 'C5', 'D3']
    },
    {
      movie: movies[0]._id,
      hallName: 'Screen 2',
      startTime: makeDate(1, 20, 0),
      ticketPrice: 10.5,
      rows: 6,
      seatsPerRow: 8,
      bookedSeats: ['C3', 'C4']
    },
    {
      movie: movies[1]._id,
      hallName: 'Screen 2',
      startTime: makeDate(0, 19, 15),
      ticketPrice: 11.0,
      rows: 6,
      seatsPerRow: 8,
      bookedSeats: ['D4', 'D5', 'E4']
    },
    {
      movie: movies[2]._id,
      hallName: 'Main Theatre Auditorium',
      startTime: makeDate(1, 19, 30),
      ticketPrice: 18.0,
      rows: 6,
      seatsPerRow: 8,
      bookedSeats: ['A4', 'A5', 'B3', 'B4', 'E5', 'E6']
    },
    {
      movie: movies[3]._id,
      hallName: 'Screen 1 (IMAX)',
      startTime: makeDate(2, 17, 45),
      ticketPrice: 13.0,
      rows: 6,
      seatsPerRow: 8,
      bookedSeats: ['C5', 'C6']
    },
    {
      movie: movies[4]._id,
      hallName: 'Main Theatre Auditorium',
      startTime: makeDate(2, 20, 0),
      ticketPrice: 22.0,
      rows: 6,
      seatsPerRow: 8,
      bookedSeats: ['B4', 'B5', 'C4', 'C5']
    },
    {
      movie: movies[5]._id,
      hallName: 'Screen 3',
      startTime: makeDate(0, 16, 0),
      ticketPrice: 9.5,
      rows: 6,
      seatsPerRow: 8,
      bookedSeats: ['D2', 'D3']
    }
  ]);

  console.log('Seed completed.');
}

if (require.main === module) {
  connectDB()
    .then(() => seedIfEmpty())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty };
