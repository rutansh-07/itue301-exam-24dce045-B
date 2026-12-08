import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BookParcelPage = () => {
  const { role } = useAuth();

  if (role === 'agent') {
    return <Navigate to="/agent" replace />;
  }

  return <BookParcelForm />;
};

const BookParcelForm = () => {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const json = await res.json();
        if (json.data) {
          setHubs(json.data);
          const firstOperational = json.data.find((h) => h.isOperational);
          if (firstOperational) setOriginHubId(firstOperational._id);
        }
      } catch {
        setError('Failed to load hubs.');
      }
    };
    fetchHubs();
  }, []);

  // Derived value during render (never stored in separate state)
  const numericWeight = parseFloat(weightKg) || 0;
  const rawEstimate = (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1);
  const estimatedCharge = numericWeight > 0 ? Math.round(rawEstimate) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Booking failed');
      }

      setBookedTrackingId(data.data.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '550px' }}>
      <div className="card">
        <h2>Book a Parcel</h2>
        <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
          <div className="form-group">
            <label>Origin Hub</label>
            <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
              <option value="">-- Select Hub --</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city}) {!hub.isOperational ? '[Non-Operational]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Destination City</label>
            <input
              type="text"
              placeholder="e.g. Mumbai"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Service Type</label>
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div style={{ padding: '0.75rem', background: '#eff6ff', borderRadius: '6px', marginBottom: '1rem' }}>
            <strong>Estimated charge: ₹{estimatedCharge}</strong>
          </div>

          {error && <p className="error-text">{error}</p>}
          {bookedTrackingId && (
            <p className="success-text">
              Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
            </p>
          )}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;