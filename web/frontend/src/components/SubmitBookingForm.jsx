import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SubmitBookingForm({ onSubmitted }) {
  const { user } = useAuth();
  const [spectatorName, setSpectatorName] = useState(user?.fullName || '');
  const [eventName, setEventName] = useState('');
  const [matchDate, setMatchDate] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.fullName && !spectatorName) {
      setSpectatorName(user.fullName);
    }
  }, [user, spectatorName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanSpectator = spectatorName.trim();
    const cleanEvent = eventName.trim();
    const cleanDate = matchDate.trim();
    const parsedPrice = Number(ticketPrice);

    if (!cleanSpectator || !cleanEvent || !cleanDate) {
      setError('Spectator name, match/event name, and match date cannot be empty.');
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Ticket price must be a non-negative valid number.');
      return;
    }

    setSubmitting(true);

    try {
      const created = await apiRequest('/tickets', {
        method: 'POST',
        body: JSON.stringify({
          spectatorName: cleanSpectator,
          eventName: cleanEvent,
          matchDate: cleanDate,
          ticketPrice: parsedPrice,
        }),
      });
      setSuccess(
        `Booking request #${created.ticketNumber} added to the pending FIFO queue.`,
      );
      setEventName('');
      setMatchDate('');
      setTicketPrice('');
      onSubmitted();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-primary text-white fw-semibold">
        Submit New Booking Request
      </div>
      <div className="card-body">
        {error && <div className="alert alert-danger py-2">{error}</div>}
        {success && <div className="alert alert-success py-2">{success}</div>}

        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Spectator Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Ali Khan"
              value={spectatorName}
              onChange={(e) => setSpectatorName(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Match / Event Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Lahore vs Karachi"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Match Date</label>
            <input
              type="date"
              className="form-control"
              value={matchDate}
              onChange={(e) => setMatchDate(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Ticket Price (PKR)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              placeholder="e.g. 2500"
              value={ticketPrice}
              onChange={(e) => setTicketPrice(e.target.value)}
              required
            />
          </div>

          <div className="col-12">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
