import { useState } from 'react';
import { getApxvdAddress } from '../config/tokenConfig';

export default function WalletCard({
  isConnected,
  account,
  balance,
  apxvdBalance,
  network,
  chainId,
  symbol,
  onConnect,
  onDisconnect,
  onCopyAddress,
  onOpenSend,
  onOpenReceive,
}) {
  const [copied, setCopied] = useState(false);
  const apxvdContract = getApxvdAddress(chainId);

  const handleCopy = () => {
    if (!account) return;
    navigator.clipboard.writeText(account);
    setCopied(true);
    if (onCopyAddress) onCopyAddress('📋 Address copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddApxvdToMetaMask = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: apxvdContract,
            symbol: 'APXVD',
            decimals: 18,
            image: 'https://cdn-icons-png.flaticon.com/512/6001/6001368.png',
          },
        },
      });
      if (onCopyAddress) onCopyAddress('🦊 Added APXVD to MetaMask!');
    } catch (e) {
      console.error(e);
    }
  };

  const truncated = account
    ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}`
    : 'Not Connected';

  return (
    <div className="clean-hero-card glass-panel">
      {/* Top Meta Bar */}
      <div className="hero-top-bar">
        <div className="hero-account-badge" onClick={handleCopy} title="Click to copy address">
          <div className="account-avatar-dot"></div>
          <span className="account-addr-txt font-mono">{truncated}</span>
          {account && <span className="copy-hint-pill">{copied ? '✓ Copied' : 'Copy'}</span>}
        </div>

        <div className="hero-network-pill">
          <span className={`status-dot ${isConnected ? 'online' : 'offline'}`}></span>
          <span>{network || 'Standby'}</span>
        </div>

        <div className="hero-auth-actions">
          {isConnected ? (
            <button className="btn-disconnect" onClick={onDisconnect} title="Disconnect wallet">
              Disconnect
            </button>
          ) : (
            <button className="btn-modern btn-modern-primary" onClick={onConnect}>
              Connect Wallet 🦊
            </button>
          )}
        </div>
      </div>

      {/* Main Big Balance Centerpiece */}
      <div className="hero-balance-section">
        <div className="hero-balance-label">Total APXVD Balance</div>
        <div className="hero-huge-balance">
          <span className="gradient-text font-heading">{apxvdBalance || '0.00'}</span>
          <span className="hero-token-symbol">APXVD</span>
        </div>

        {/* Secondary Gas Asset Line */}
        <div className="hero-secondary-balance">
          <span>Gas Balance:</span>
          <strong className="font-mono">{balance} {symbol || 'tBNB'}</strong>
          <span className="token-rate-sub">· 1,000,000 Total Supply</span>
        </div>
      </div>

      {/* Primary Action Buttons: Send & Receive */}
      <div className="hero-action-buttons">
        <button
          className="hero-action-btn primary"
          onClick={onOpenSend}
          disabled={!isConnected}
        >
          <span className="btn-icon">↗</span>
          <span>Send APXVD</span>
        </button>

        <button
          className="hero-action-btn secondary"
          onClick={onOpenReceive}
          disabled={!isConnected}
        >
          <span className="btn-icon">↙</span>
          <span>Receive & QR</span>
        </button>

        <button
          className="hero-action-btn subtle"
          onClick={handleAddApxvdToMetaMask}
          disabled={!isConnected}
          title="Add token to MetaMask"
        >
          <span className="btn-icon">🦊</span>
          <span>Add to MetaMask</span>
        </button>
      </div>
    </div>
  );
}
