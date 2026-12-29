import { useState } from 'react';
import { apiRequest } from '../api/client';

export default function ConfirmedTicketsTab({
  tickets,
  searchTerm,
  onSearchChange,
  onUpdated,
}) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const handleCancel = async (ticket) => {
    setError('');
    setMessage('');
    setBusyId(ticket.id);
    try {
      await apiRequest(`/tickets/${ticket.id}/cancel`, {
        method: 'PATCH',
      });
      setMessage(
        `Ticket #${ticket.ticketNumber} has been cancelled and moved to Cancellation History.`,
      );
      onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
        <div>
          <h5 className="mb-0">Confirmed Tickets</h5>
          <small className="text-muted">
            Search by Ticket ID, spectator name, or match/event.
          </small>
        </div>

        <div className="input-group" style={{ maxWidth: '320px' }}>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Search ID, spectator, or match..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => onSearchChange('')}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="card-body">
        {error && <div className="alert alert-danger py-2">{error}</div>}
        {message && <div className="alert alert-warning py-2">{message}</div>}

        {tickets.length === 0 ? (
          <p className="text-muted mb-0">No confirmed tickets found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Ticket ID</th>
                  <th>Spectator</th>
                  <th>Match / Event</th>
                  <th>Match Date</th>
                  <th>Price (PKR)</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="fw-semibold">#{ticket.ticketNumber}</td>
                    <td>{ticket.spectatorName}</td>
                    <td>{ticket.eventName}</td>
                    <td>{ticket.matchDate}</td>
                    <td>{Number(ticket.ticketPrice).toFixed(2)}</td>
                    <td>
                      <span className="badge bg-success">CONFIRMED</span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        disabled={busyId === ticket.id}
                        onClick={() => handleCancel(ticket)}
                      >
                        {busyId === ticket.id ? 'Cancelling...' : 'Cancel Ticket'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
