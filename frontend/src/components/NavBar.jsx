import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div>
        <strong>SwiftParcel</strong>
      </div>
      <div>
        <Link to="/">Login</Link>
        {token && role === 'customer' && <Link to="/book">Book Parcel</Link>}
        {token && role === 'customer' && <Link to="/my-parcels">My Parcels</Link>}
        {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
        {token && (
          <button onClick={handleLogout} style={{ marginLeft: '0.5rem', padding: '0.35rem 0.75rem' }}>
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default NavBar;