import { useAuth } from '../context/AuthContext';

export default function Header({ currentPage, onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => onNavigate('home')}>
          CineBook<span>Cinema &amp; Theatre</span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <button
            className={`nav-btn ${
              currentPage === 'home' || currentPage === 'book' || currentPage === 'payment'
                ? 'active'
                : ''
            }`}
            onClick={() => onNavigate('home')}
          >
            What&apos;s On
          </button>
          <button
            className={`nav-btn ${currentPage === 'bookings' ? 'active' : ''}`}
            onClick={() => onNavigate('bookings')}
          >
            My Bookings
          </button>
          {user && user.role === 'admin' && (
            <button
              className={`nav-btn ${currentPage === 'admin' ? 'active' : ''}`}
              onClick={() => onNavigate('admin')}
            >
              Box Office
            </button>
          )}
        </nav>

        <div className="header-right">
          {user ? (
            <>
              <span className="user-chip">{user.name}</span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  logout();
                  onNavigate('home');
                }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('auth')}>
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
