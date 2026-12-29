export default function StatsCards({ stats }) {
  const cards = [
    {
      label: 'Confirmed Tickets',
      value: stats.confirmedCount,
      border: 'border-success',
      text: 'text-success',
    },
    {
      label: 'Pending Queue (FIFO)',
      value: stats.pendingCount,
      border: 'border-warning',
      text: 'text-warning',
    },
    {
      label: 'Cancelled (LIFO)',
      value: stats.cancelledCount,
      border: 'border-danger',
      text: 'text-danger',
    },
    {
      label: 'Total Stored Records',
      value: stats.totalStoredRecords,
      border: 'border-primary',
      text: 'text-primary',
    },
  ];

  return (
    <div className="row g-3 mb-4">
      {cards.map((card) => (
        <div key={card.label} className="col-sm-6 col-lg-3">
          <div className={`card shadow-sm h-100 border-start border-4 ${card.border}`}>
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold">
                {card.label}
              </div>
              <div className={`display-6 fw-bold mt-1 ${card.text}`}>
                {card.value}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
