import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest } from './api/client';
import AuthPage from './components/AuthPage';
import CancelledHistoryTab from './components/CancelledHistoryTab';
import ConfirmedTicketsTab from './components/ConfirmedTicketsTab';
import Navbar from './components/Navbar';
import PendingQueueTab from './components/PendingQueueTab';
import StatsCards from './components/StatsCards';
import SubmitBookingForm from './components/SubmitBookingForm';
import { AuthProvider, useAuth } from './context/AuthContext';

function Dashboard() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('confirmed');
  const [pendingRequests, setPendingRequests] = useState([]);
  const [confirmedTickets, setConfirmedTickets] = useState([]);
  const [cancelledTickets, setCancelledTickets] = useState([]);
  const [stats, setStats] = useState({
    confirmedCount: 0,
    pendingCount: 0,
    cancelledCount: 0,
    rejectedCount: 0,
    totalStoredRecords: 0,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [fetchError, setFetchError] = useState('');
  const searchTermRef = useRef('');
  const hasLoadedInitialRef = useRef(false);

  searchTermRef.current = searchTerm;

  const loadData = useCallback(async () => {
    if (!user) return;
    setFetchError('');

    try {
      const trimmed = searchTermRef.current.trim();
      const searchQuery = trimmed
        ? `?search=${encodeURIComponent(trimmed)}`
        : '';

      const [pending, confirmed, cancelled, statsData] = await Promise.all([
        apiRequest('/tickets/pending'),
        apiRequest(`/tickets/confirmed${searchQuery}`),
        apiRequest('/tickets/cancelled'),
        apiRequest('/tickets/stats'),
      ]);

      setPendingRequests(pending);
      setConfirmedTickets(confirmed);
      setCancelledTickets(cancelled);
      setStats(statsData);
    } catch (err) {
      setFetchError(err.message);
    }
  }, [user]);

  useEffect(() => {
    hasLoadedInitialRef.current = false;
    if (user) {
      loadData().finally(() => {
        hasLoadedInitialRef.current = true;
      });
    }
  }, [user, loadData]);

  // Debounce confirmed ticket search and only re-fetch the confirmed list.
  useEffect(() => {
    if (!user || !hasLoadedInitialRef.current) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setFetchError('');
        const trimmed = searchTerm.trim();
        const searchQuery = trimmed
          ? `?search=${encodeURIComponent(trimmed)}`
          : '';
        const confirmed = await apiRequest(`/tickets/confirmed${searchQuery}`, {
          signal: controller.signal,
        });
        setConfirmedTickets(confirmed);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setFetchError(err.message);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [user, searchTerm]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-2 text-muted">Loading application...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="container py-4">
      <StatsCards stats={stats} />

      {fetchError && (
        <div className="alert alert-danger py-2">{fetchError}</div>
      )}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'submit' ? 'active' : ''}`}
            onClick={() => setActiveTab('submit')}
          >
            Submit Booking
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            Pending Queue ({stats.pendingCount})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'confirmed' ? 'active' : ''}`}
            onClick={() => setActiveTab('confirmed')}
          >
            Confirmed Tickets ({stats.confirmedCount})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'cancelled' ? 'active' : ''}`}
            onClick={() => setActiveTab('cancelled')}
          >
            Cancelled History ({stats.cancelledCount})
          </button>
        </li>
      </ul>

      {activeTab === 'submit' && (
        <SubmitBookingForm onSubmitted={loadData} />
      )}
      {activeTab === 'pending' && (
        <PendingQueueTab
          requests={pendingRequests}
          isAdmin={isAdmin}
          onUpdated={loadData}
        />
      )}
      {activeTab === 'confirmed' && (
        <ConfirmedTicketsTab
          tickets={confirmedTickets}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onUpdated={loadData}
        />
      )}
      {activeTab === 'cancelled' && (
        <CancelledHistoryTab tickets={cancelledTickets} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Dashboard />
    </AuthProvider>
  );
}
