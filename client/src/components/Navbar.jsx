import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

/**
 * Navbar — Top navigation bar with user info and logout.
 * Glassmorphic sticky design.
 */
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <a href="/dashboard" className="navbar-brand">
          <span className="navbar-brand-icon">⛓️</span>
          <span className="navbar-brand-text">iMeta Chain</span>
        </a>

        <div className="navbar-right">
          <span className="navbar-user">
            Hello, <strong>{user?.name || 'User'}</strong>
          </span>
          <button className="navbar-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
