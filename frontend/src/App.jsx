import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import PaymentPage from './pages/PaymentPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';

function AppShell() {
  const [page, setPage] = useState('home');
  const [selectedScreeningId, setSelectedScreeningId] = useState(null);
  const [checkoutData, setCheckoutData] = useState(null);
  const [returnPage, setReturnPage] = useState('home');

  function handleSelectScreening(screeningId) {
    setSelectedScreeningId(screeningId);
    setCheckoutData(null);
    setPage('book');
  }

  function handleNeedAuth(nextTarget = 'book') {
    setReturnPage(nextTarget);
    setPage('auth');
  }

  function handleProceedToPayment(screening, selectedSeats) {
    setCheckoutData({ screening, selectedSeats });
    setPage('payment');
  }

  return (
    <div>
      <Header currentPage={page} onNavigate={(next) => setPage(next)} />

      <main className="main-wrap">
        {page === 'home' && <HomePage onSelectScreening={handleSelectScreening} />}
        {page === 'book' && (
          <BookingPage
            screeningId={selectedScreeningId}
            onBack={() => setPage('home')}
            onNeedAuth={() => handleNeedAuth('book')}
            onProceedToPayment={handleProceedToPayment}
          />
        )}
        {page === 'payment' && (
          <PaymentPage
            screening={checkoutData?.screening}
            selectedSeats={checkoutData?.selectedSeats || []}
            onBackToSeats={() => setPage('book')}
            onViewBookings={() => {
              setCheckoutData(null);
              setPage('bookings');
            }}
          />
        )}
        {page === 'bookings' && (
          <MyBookingsPage
            onGoAuth={() => handleNeedAuth('bookings')}
            onBrowse={() => setPage('home')}
          />
        )}
        {page === 'admin' && <AdminPage />}
        {page === 'auth' && <AuthPage onSuccess={() => setPage(returnPage || 'home')} />}
      </main>

      <footer className="site-footer">
        &copy; 2026 CineBook UK &mdash; Cinema &amp; Theatre Box Office
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
