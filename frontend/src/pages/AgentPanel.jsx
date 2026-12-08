import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AgentPanel = () => {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Delivery Agent Control Panel</h2>
        <p style={{ marginTop: '0.75rem', color: '#4b5563' }}>
          Agent status update tools and hub operational toggles placeholder. Use the REST endpoints{' '}
          <code>PATCH /api/v1/parcels/:id/status</code> and <code>PATCH /api/v1/hubs/:id</code> to manage shipments and hubs.
        </p>
      </div>
    </div>
  );
};

export default AgentPanel;