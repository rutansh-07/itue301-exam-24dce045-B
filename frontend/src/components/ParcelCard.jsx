const STATUS_COLORS = {
  booked: '#2563eb',             // blue
  'in-transit': '#f97316',       // orange
  'out-for-delivery': '#9333ea', // purple
  delivered: '#16a34a',          // green
  cancelled: '#6b7280',          // grey
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <h3>
          Tracking ID: {trackingId}
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </h3>
        <p><strong>Destination:</strong> {destinationCity}</p>
        <p><strong>Weight:</strong> {weightKg} kg | <strong>Service:</strong> {serviceType}</p>
        <p><strong>Charge:</strong> ₹{charge}</p>
      </div>

      <div style={{ textAlign: 'right' }}>
        <div style={{ marginBottom: '0.75rem' }}>
          <span className="badge" style={{ backgroundColor: badgeColor }}>
            {status}
          </span>
        </div>

        {status === 'booked' && (
          <button className="danger" onClick={() => onCancel(trackingId)}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default ParcelCard;