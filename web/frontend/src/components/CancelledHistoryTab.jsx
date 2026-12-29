export default function CancelledHistoryTab({ tickets }) {
  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-white py-3">
        <h5 className="mb-0">Cancelled Tickets (LIFO History)</h5>
        <small className="text-muted">
          Most recently cancelled tickets appear at the top (Last-In, First-Out order).
        </small>
      </div>

      <div className="card-body">
        {tickets.length === 0 ? (
          <p className="text-muted mb-0">No cancelled tickets recorded.</p>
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
                  <th>Cancelled At</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket, index) => (
                  <tr key={ticket.id}>
                    <td className="fw-semibold">
                      #{ticket.ticketNumber}{' '}
                      {index === 0 && (
                        <span className="badge bg-danger ms-1">Most Recent</span>
                      )}
                    </td>
                    <td>{ticket.spectatorName}</td>
                    <td>{ticket.eventName}</td>
                    <td>{ticket.matchDate}</td>
                    <td>{Number(ticket.ticketPrice).toFixed(2)}</td>
                    <td>
                      {ticket.cancelledAt
                        ? new Date(ticket.cancelledAt).toLocaleString()
                        : '-'}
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
