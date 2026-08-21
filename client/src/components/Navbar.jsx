import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar({
  currentNetwork,
  chainId,
  isWalletConnected,
  onOpenLoaderPreview,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  return (
    <nav className="dashboard-nav">
      <div className="dashboard-nav-inner">
        <div className="nav-brand">
          <div className="nav-logo">⚡</div>
          <div>
            <div className="nav-title gradient-text">iMeta Nexus</div>
            <div className="nav-subtitle">Web3 Multi-Chain Terminal</div>
          </div>
        </div>

        <div className="nav-actions">
          {/* Preview Loading Screen Button */}
          <button
            className="btn-preview-loader"
            onClick={onOpenLoaderPreview}
            title="Preview Cyber Loading Page"
          >
            <span>⚡ Preview Loader</span>
          </button>

          {/* Live Node / Network Status */}
          <div className="nav-status-pill">
            <span className={`status-pulse ${isWalletConnected ? 'online' : 'offline'}`}></span>
            <span>{isWalletConnected ? `${currentNetwork || 'Connected'} (${chainId || '31337'})` : 'Wallet Standby'}</span>
          </div>

          {/* User Profile Badge & Logout */}
          <div className="user-profile-badge">
            <div className="user-avatar-circle">{userInitials}</div>
            <div className="user-text-info">
              <span className="user-name-label">{user?.name || 'Explorer'}</span>
              <span className="user-email-sub">{user?.email}</span>
            </div>
            <button className="nav-logout-btn" onClick={handleLogout} title="Sign Out">
              <span>Sign Out</span>
              <span>🚪</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
