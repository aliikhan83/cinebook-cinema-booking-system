import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { formatShowtime } from '../services/seatUtils';

export default function HomePage({ onSelectScreening }) {
  const [movies, setMovies] = useState([]);
  const [screenings, setScreenings] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [genreFilter, setGenreFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [movieList, screeningList] = await Promise.all([
          api.getMovies({ search, type: typeFilter, genre: genreFilter }),
          api.getScreenings()
        ]);
        if (active) {
          setMovies(movieList);
          setScreenings(screeningList);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [search, typeFilter, genreFilter]);

  const genres = ['All', 'Sci-Fi', 'Drama', 'Classic Theatre', 'Musical', 'Animation', 'Comedy'];

  return (
    <div>
      <div className="page-intro">
        <h1>What&apos;s On</h1>
        <p>Select a film or live theatre showtime below to choose your seats and book tickets.</p>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          placeholder="Search films or theatre shows..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search titles"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by format"
        >
          <option value="All">All Formats</option>
          <option value="Cinema">Cinema</option>
          <option value="Theatre">Theatre</option>
        </select>
        <select
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          aria-label="Filter by genre"
        >
          {genres.map((g) => (
            <option key={g} value={g}>
              {g === 'All' ? 'All Genres' : g}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading listings...</p>
      ) : movies.length === 0 ? (
        <div className="panel">
          <p>No films or theatre shows match your search.</p>
        </div>
      ) : (
        <div className="movie-grid">
          {movies.map((movie) => {
            const movieScreenings = screenings.filter(
              (s) => s.movie && s.movie._id === movie._id
            );
            return (
              <article className="movie-card" key={movie._id}>
                <div className="movie-top">
                  <h3>{movie.title}</h3>
                  <span className="rating-badge">{movie.rating}</span>
                </div>

                <div className="movie-meta">
                  {movie.type || 'Cinema'} &middot; {movie.genre} &middot; {movie.durationMins} mins
                </div>
                <p className="movie-desc">{movie.description}</p>

                <div>
                  <div className="showtime-heading">Showtimes:</div>
                  {movieScreenings.length === 0 ? (
                    <span style={{ fontSize: '13px', color: '#666' }}>
                      No showtimes listed yet.
                    </span>
                  ) : (
                    <div className="showtime-list">
                      {movieScreenings.map((scr) => {
                        const totalSeats = (scr.rows || 6) * (scr.seatsPerRow || 8);
                        const available = totalSeats - (scr.bookedSeats?.length || 0);
                        return (
                          <button
                            key={scr._id}
                            className="showtime-btn"
                            onClick={() => onSelectScreening(scr._id)}
                          >
                            <strong>{formatShowtime(scr.startTime)}</strong>
                            <span>
                              {scr.hallName} &middot; £{Number(scr.ticketPrice).toFixed(2)} &middot;{' '}
                              {available} seats left
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
