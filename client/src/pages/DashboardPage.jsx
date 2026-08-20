import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import WalletCard from '../components/WalletCard';
import '../styles/dashboard.css';

/**
 * DashboardPage — Main authenticated page.
 * Shows user welcome, stat cards, and MetaMask wallet connection.
 */
export default function DashboardPage() {
  const { user } = useAuth();

  const firstName = user?.name?.split(' ')[0] || 'User';
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '--';

  return (
    <div className="dashboard-container">
      <Navbar />

      <div className="dashboard-content">
        <div className="welcome-section">
          <h1 className="welcome-greeting">
            Welcome back, <span>{firstName}</span> 👋
          </h1>
          <p className="welcome-subtitle">
            Manage your wallet and track your blockchain activity.
          </p>
        </div>

        <div className="dashboard-grid">
          {/* Stat Cards */}
          <div className="stat-card glass-card">
            <div className="stat-icon purple">👤</div>
            <div className="stat-info">
              <div className="stat-label">Account</div>
              <div className="stat-value small">{user?.email || '--'}</div>
            </div>
          </div>

          <div className="stat-card glass-card">
            <div className="stat-icon green">📅</div>
            <div className="stat-info">
              <div className="stat-label">Member Since</div>
              <div className="stat-value small">{memberSince}</div>
            </div>
          </div>

          <div className="stat-card glass-card">
            <div className="stat-icon blue">🔗</div>
            <div className="stat-info">
              <div className="stat-label">Network</div>
              <div className="stat-value small">Multi-Chain Ready</div>
            </div>
          </div>

          <div className="stat-card glass-card">
            <div className="stat-icon orange">🛡️</div>
            <div className="stat-info">
              <div className="stat-label">Security</div>
              <div className="stat-value small">JWT Protected</div>
            </div>
          </div>

          {/* Wallet Connection Card */}
          <WalletCard />
        </div>
      </div>
    </div>
  );
}
