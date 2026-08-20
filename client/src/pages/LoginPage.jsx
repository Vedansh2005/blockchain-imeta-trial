import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please provide both your email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-modern glass-panel">
        <div className="auth-header">
          <div className="auth-logo-badge">⛓️</div>
          <h1 className="auth-title">
            Sign In to <span className="gradient-text">iMeta</span>
          </h1>
          <p className="auth-subtitle">
            Secure Web3 gateway & multi-chain dashboard
          </p>
        </div>

        <div className="auth-features">
          <span className="auth-feature-pill">⚡ Instant Connect</span>
          <span className="auth-feature-pill">🔒 JWT Encrypted</span>
          <span className="auth-feature-pill">🌐 Multi-Chain EVM</span>
        </div>

        {error && (
          <div className="auth-alert-error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} style={{ marginTop: error ? '1rem' : '0' }}>
          <div className="form-input-group">
            <label className="form-input-label" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-input-group">
            <label className="form-input-label" htmlFor="login-password">
              Password
            </label>
            <div className="password-input-wrapper">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-modern btn-modern-primary"
            style={{ width: '100%', marginTop: '0.75rem', padding: '0.95rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In to Dashboard →'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account yet? <Link to="/signup">Create one now</Link>
        </div>
      </div>
    </div>
  );
}
