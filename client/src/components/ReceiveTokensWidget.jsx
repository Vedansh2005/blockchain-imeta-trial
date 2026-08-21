import { useState } from 'react';
import { getApxvdAddress } from '../config/tokenConfig';

export default function ReceiveTokensWidget({ isConnected, userAddress, chainId, onToast, isModal = false, onClose }) {
  const [copied, setCopied] = useState(false);
  const apxvdAddress = getApxvdAddress(chainId);

  const handleCopyAddress = () => {
    if (!userAddress) return;
    navigator.clipboard.writeText(userAddress);
    setCopied(true);
    if (onToast) onToast('📋 Address copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddTokenToMetaMask = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: apxvdAddress,
            symbol: 'APXVD',
            decimals: 18,
            image: 'https://cdn-icons-png.flaticon.com/512/6001/6001368.png',
          },
        },
      });
      if (onToast) onToast('🦊 Added APXVD to MetaMask!');
    } catch (error) {
      console.error(error);
    }
  };

  const content = (
    <div className={`receive-clean-box ${isModal ? 'modal-inner' : 'glass-panel simple-card'}`}>
      <div className="simple-card-header">
        <div>
          <h3 className="simple-card-title">Receive Tokens</h3>
          <p className="simple-card-sub">Share your QR code or address to get APXVD</p>
        </div>
        {isModal && (
          <button className="clean-close-btn" onClick={onClose}>✕</button>
        )}
      </div>

      <div className="receive-clean-center">
        {/* QR Code */}
        <div className="clean-qr-wrapper">
          <svg viewBox="0 0 100 100" width="140" height="140" className="qr-svg-clean">
            <rect width="100" height="100" fill="#ffffff" rx="10" />
            <rect x="10" y="10" width="24" height="24" fill="#070913" rx="4" />
            <rect x="14" y="14" width="16" height="16" fill="#ffffff" rx="2" />
            <rect x="18" y="18" width="8" height="8" fill="#6366f1" />

            <rect x="66" y="10" width="24" height="24" fill="#070913" rx="4" />
            <rect x="70" y="14" width="16" height="16" fill="#ffffff" rx="2" />
            <rect x="74" y="18" width="8" height="8" fill="#6366f1" />

            <rect x="10" y="66" width="24" height="24" fill="#070913" rx="4" />
            <rect x="14" y="70" width="16" height="16" fill="#ffffff" rx="2" />
            <rect x="18" y="74" width="8" height="8" fill="#6366f1" />

            <circle cx="42" cy="18" r="3" fill="#070913" />
            <circle cx="54" cy="18" r="3" fill="#070913" />
            <circle cx="42" cy="30" r="3" fill="#6366f1" />
            <circle cx="54" cy="30" r="3" fill="#070913" />
            <circle cx="18" cy="46" r="3" fill="#070913" />
            <circle cx="30" cy="46" r="3" fill="#6366f1" />
            <circle cx="42" cy="46" r="3" fill="#070913" />
            <circle cx="54" cy="46" r="3" fill="#6366f1" />
            <circle cx="66" cy="46" r="3" fill="#070913" />
            <circle cx="78" cy="46" r="3" fill="#070913" />
            <circle cx="42" cy="58" r="3" fill="#070913" />
            <circle cx="54" cy="58" r="3" fill="#6366f1" />
            <circle cx="42" cy="74" r="3" fill="#6366f1" />
            <circle cx="54" cy="74" r="3" fill="#070913" />
            <circle cx="66" cy="74" r="3" fill="#070913" />
            <circle cx="78" cy="74" r="3" fill="#6366f1" />
          </svg>
        </div>

        {/* Address & Copy Action */}
        <div className="clean-address-container" onClick={handleCopyAddress} title="Click to copy">
          <div className="address-label-sub">Your Wallet Address</div>
          <div className="address-display-txt font-mono">
            {userAddress || 'Connect wallet to view'}
          </div>
          <button className="btn-copy-clean">
            {copied ? '✓ Copied to Clipboard' : '📋 Copy Address'}
          </button>
        </div>

        {/* Action Button: Add to MetaMask */}
        <button
          className="btn-modern btn-modern-secondary btn-watch-subtle"
          onClick={handleAddTokenToMetaMask}
          disabled={!isConnected}
        >
          <span>🦊 1-Click Add APXVD to MetaMask</span>
        </button>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div onClick={(e) => e.stopPropagation()}>
          {content}
        </div>
      </div>
    );
  }

  return content;
}
