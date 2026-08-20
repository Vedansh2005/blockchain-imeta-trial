import { useState } from 'react';

export default function WalletCard({
  isConnected,
  account,
  balance,
  network,
  chainId,
  symbol,
  onConnect,
  onDisconnect,
  onCopyAddress,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!account) return;
    navigator.clipboard.writeText(account);
    setCopied(true);
    if (onCopyAddress) onCopyAddress('Address copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const truncated = account
    ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}`
    : 'Not Connected';

  return (
    <div className="wallet-hero-panel glass-panel">
      <div className="wallet-hero-top">
        <div className="wallet-brand-group">
          <div className="metamask-fox-avatar">🦊</div>
          <div>
            <div className="wallet-brand-name">MetaMask Connection</div>
            <div className="wallet-chain-badge">
              <span className={`status-pulse ${isConnected ? 'online' : 'offline'}`}></span>
              <span>{network || 'Standby'}</span>
            </div>
          </div>
        </div>

        <button
          className={`btn-modern ${isConnected ? 'btn-modern-danger' : 'btn-modern-primary'}`}
          onClick={isConnected ? onDisconnect : onConnect}
        >
          {isConnected ? 'Disconnect ✖' : 'Connect Wallet 🦊'}
        </button>
      </div>

      {/* Main Balance Display */}
      <div className="wallet-balance-center">
        <div className="balance-eyebrow">Available Balance</div>
        <div className="balance-huge-value">
          <span className="gradient-text">{balance}</span>
          <span className="balance-symbol-tag">{symbol || 'ETH'}</span>
        </div>
      </div>

      {/* Grid of Key Wallet Attributes */}
      <div className="wallet-specs-grid">
        <div className="spec-card">
          <div className="spec-card-label">Active Address</div>
          <div className="spec-card-value-row">
            <span className="spec-card-value mono" title={account}>
              {truncated}
            </span>
            {account && (
              <button
                className="copy-icon-btn"
                onClick={handleCopy}
                title="Copy full address"
              >
                {copied ? '✅' : '📋'}
              </button>
            )}
          </div>
        </div>

        <div className="spec-card">
          <div className="spec-card-label">Network ID (Chain)</div>
          <div className="spec-card-value-row">
            <span className="spec-card-value mono">{chainId || '--'}</span>
          </div>
        </div>

        <div className="spec-card">
          <div className="spec-card-label">Status</div>
          <div className="spec-card-value-row">
            <span className={`status-pill-badge ${isConnected ? 'connected' : 'disconnected'}`}>
              {isConnected ? '● Connected' : '○ Disconnected'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
