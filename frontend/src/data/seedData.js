function futureISO(daysAhead, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const INITIAL_MOVIES = [
  {
    _id: 'mov-1',
    title: 'Dune: Part Two',
    type: 'Cinema',
    genre: 'Sci-Fi',
    durationMins: 166,
    rating: '12A',
    language: 'English',
    description:
      'Paul Atreides unites with the Fremen on Arrakis while facing impossible choices between love and the fate of the known universe.',
    posterColor: '#8c4a1c',
    active: true
  },
  {
    _id: 'mov-2',
    title: 'Oppenheimer',
    type: 'Cinema',
    genre: 'Drama',
    durationMins: 180,
    rating: '15',
    language: 'English',
    description:
      'The story of physicist J. Robert Oppenheimer and his pivotal role in leading the Manhattan Project during World War II.',
    posterColor: '#2d3748',
    active: true
  },
  {
    _id: 'mov-3',
    title: 'Hamlet (Live Stage)',
    type: 'Theatre',
    genre: 'Classic Theatre',
    durationMins: 155,
    rating: '12A',
    language: 'English',
    description:
      'A contemporary stage production of Shakespeare’s tragedy exploring grief, loyalty, and political intrigue in Elsinore.',
    posterColor: '#5c1d2e',
    active: true
  },
  {
    _id: 'mov-4',
    title: 'Interstellar (IMAX Revival)',
    type: 'Cinema',
    genre: 'Sci-Fi',
    durationMins: 169,
    rating: '12A',
    language: 'English',
    description:
      'A team of explorers travel through a wormhole near Saturn in search of a new habitable home for humanity.',
    posterColor: '#1b365d',
    active: true
  },
  {
    _id: 'mov-5',
    title: 'The Phantom of the Opera',
    type: 'Theatre',
    genre: 'Musical',
    durationMins: 150,
    rating: 'PG',
    language: 'English',
    description:
      'Live orchestral musical following a mysterious masked composer beneath the Paris Opera House and a gifted young soprano.',
    posterColor: '#3b2449',
    active: true
  },
  {
    _id: 'mov-6',
    title: 'Spider-Man: Across the Spider-Verse',
    type: 'Cinema',
    genre: 'Animation',
    durationMins: 140,
    rating: 'PG',
    language: 'English',
    description:
      'Miles Morales journeys across the multiverse and encounters a society of Spider-People charged with protecting its existence.',
    posterColor: '#8a1c30',
    active: true
  }
];

export const INITIAL_SCREENINGS = [
  {
    _id: 'scr-1',
    movie: 'mov-1',
    hallName: 'Screen 1 (IMAX)',
    startTime: futureISO(0, 18, 30),
    ticketPrice: 12.5,
    rows: 6,
    seatsPerRow: 8,
    bookedSeats: ['B4', 'B5', 'C4', 'C5', 'D3']
  },
  {
    _id: 'scr-2',
    movie: 'mov-1',
    hallName: 'Screen 2',
    startTime: futureISO(1, 20, 0),
    ticketPrice: 10.5,
    rows: 6,
    seatsPerRow: 8,
    bookedSeats: ['C3', 'C4']
  },
  {
    _id: 'scr-3',
    movie: 'mov-2',
    hallName: 'Screen 2',
    startTime: futureISO(0, 19, 15),
    ticketPrice: 11.0,
    rows: 6,
    seatsPerRow: 8,
    bookedSeats: ['D4', 'D5', 'E4']
  },
  {
    _id: 'scr-4',
    movie: 'mov-3',
    hallName: 'Main Theatre Auditorium',
    startTime: futureISO(1, 19, 30),
    ticketPrice: 18.0,
    rows: 6,
    seatsPerRow: 8,
    bookedSeats: ['A4', 'A5', 'B3', 'B4', 'E5', 'E6']
  },
  {
    _id: 'scr-5',
    movie: 'mov-4',
    hallName: 'Screen 1 (IMAX)',
    startTime: futureISO(2, 17, 45),
    ticketPrice: 13.0,
    rows: 6,
    seatsPerRow: 8,
    bookedSeats: ['C5', 'C6']
  },
  {
    _id: 'scr-6',
    movie: 'mov-5',
    hallName: 'Main Theatre Auditorium',
    startTime: futureISO(2, 20, 0),
    ticketPrice: 22.0,
    rows: 6,
    seatsPerRow: 8,
    bookedSeats: ['B4', 'B5', 'C4', 'C5']
  },
  {
    _id: 'scr-7',
    movie: 'mov-6',
    hallName: 'Screen 3',
    startTime: futureISO(0, 16, 0),
    ticketPrice: 9.5,
    rows: 6,
    seatsPerRow: 8,
    bookedSeats: ['D2', 'D3']
  }
];
