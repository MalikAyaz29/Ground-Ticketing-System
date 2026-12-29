import { useState } from 'react';
import { apiRequest } from '../api/client';

export default function PendingQueueTab({ requests, isAdmin, onUpdated }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleProcessNext = async (decision) => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const updated = await apiRequest('/tickets/process-next', {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      setMessage(
        `Ticket #${updated.ticketNumber} (${updated.spectatorName}) was ${
          decision === 'APPROVE' ? 'approved and confirmed' : 'rejected'
        }.`,
      );
      onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleProcessSpecific = async (id, decision) => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const updated = await apiRequest(`/tickets/${id}/process`, {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      });
      setMessage(
        `Ticket #${updated.ticketNumber} marked as ${updated.status}.`,
      );
      onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
        <div>
          <h5 className="mb-0">Pending Booking Requests (FIFO Queue)</h5>
          <small className="text-muted">
            Oldest requests appear first and are processed in First-In, First-Out order.
          </small>
        </div>

        {isAdmin && requests.length > 0 && (
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-success btn-sm"
              disabled={busy}
              onClick={() => handleProcessNext('APPROVE')}
            >
              Approve Next (FIFO)
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              disabled={busy}
              onClick={() => handleProcessNext('REJECT')}
            >
              Reject Next (FIFO)
            </button>
          </div>
        )}
      </div>

      <div className="card-body">
        {error && <div className="alert alert-danger py-2">{error}</div>}
        {message && <div className="alert alert-info py-2">{message}</div>}

        {requests.length === 0 ? (
          <p className="text-muted mb-0">No pending booking requests in the queue.</p>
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
                  <th>Queue Position</th>
                  {isAdmin && <th className="text-end">Admin Action</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map((ticket, index) => (
                  <tr key={ticket.id}>
                    <td className="fw-semibold">#{ticket.ticketNumber}</td>
                    <td>{ticket.spectatorName}</td>
                    <td>{ticket.eventName}</td>
                    <td>{ticket.matchDate}</td>
                    <td>{Number(ticket.ticketPrice).toFixed(2)}</td>
                    <td>
                      {index === 0 ? (
                        <span className="badge bg-warning text-dark">
                          Front of Queue
                        </span>
                      ) : (
                        <span className="text-muted small">#{index + 1}</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-outline-success"
                            disabled={busy}
                            onClick={() => handleProcessSpecific(ticket.id, 'APPROVE')}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            disabled={busy}
                            onClick={() => handleProcessSpecific(ticket.id, 'REJECT')}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    )}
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
