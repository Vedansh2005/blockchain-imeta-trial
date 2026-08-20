import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

/**
 * Network configuration mapping — maps chain IDs to display names and symbols.
 */
const NETWORK_MAP = {
  '1': { name: 'Ethereum Mainnet', symbol: 'ETH' },
  '5': { name: 'Goerli Testnet', symbol: 'ETH' },
  '11155111': { name: 'Sepolia Testnet', symbol: 'ETH' },
  '56': { name: 'BNB Smart Chain', symbol: 'BNB' },
  '97': { name: 'BNB Testnet', symbol: 'tBNB' },
  '137': { name: 'Polygon Mainnet', symbol: 'POL' },
  '31337': { name: 'Hardhat Localhost', symbol: 'ETH' },
};

/**
 * WalletCard — MetaMask wallet connection component.
 * Migrated from the original index.html into a React component.
 */
export default function WalletCard() {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('0');
  const [network, setNetwork] = useState('--');
  const [chainId, setChainId] = useState('--');
  const [symbol, setSymbol] = useState('ETH');

  const updateWalletInfo = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const bal = await provider.getBalance(address);
      const net = await provider.getNetwork();

      const chainIdStr = net.chainId.toString();
      const networkInfo = NETWORK_MAP[chainIdStr] || { name: net.name, symbol: 'ETH' };

      setIsConnected(true);
      setAccount(address);
      setBalance(parseFloat(ethers.formatEther(bal)).toFixed(4));
      setNetwork(networkInfo.name);
      setChainId(chainIdStr);
      setSymbol(networkInfo.symbol);
    } catch (err) {
      console.error('Wallet update error:', err);
    }
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask is not installed in your browser.');
      return;
    }
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      await updateWalletInfo();
    } catch (err) {
      console.error('Connection error:', err);
    }
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setAccount('');
    setBalance('0');
    setNetwork('--');
    setChainId('--');
    setSymbol('ETH');
  };

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0 && isConnected) {
        updateWalletInfo();
      } else {
        disconnectWallet();
      }
    };

    const handleChainChanged = () => {
      if (isConnected) updateWalletInfo();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Check if already connected
    window.ethereum.request({ method: 'eth_accounts' }).then((accs) => {
      if (accs.length > 0) updateWalletInfo();
    });

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [isConnected, updateWalletInfo]);

  const truncatedAddress = account
    ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}`
    : 'Not Connected';

  return (
    <div className="wallet-section">
      <div className="wallet-card glass-card">
        <div className="wallet-header">
          <div className="wallet-title">
            <span className="wallet-title-icon">🦊</span>
            MetaMask Wallet
          </div>

          <button
            className={`btn-primary wallet-connect-btn ${isConnected ? 'btn-danger' : ''}`}
            onClick={isConnected ? disconnectWallet : connectWallet}
          >
            {isConnected ? 'Disconnect ✖' : 'Connect Wallet'}
          </button>
        </div>

        <div className="wallet-details">
          <div className="wallet-detail-item">
            <div className="wallet-detail-label">Status</div>
            <div className="wallet-detail-value">
              <span className={`wallet-status-badge ${isConnected ? 'connected' : 'disconnected'}`}>
                <span className="status-dot"></span>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>

          <div className="wallet-detail-item">
            <div className="wallet-detail-label">Address</div>
            <div className="wallet-detail-value" title={account}>
              {truncatedAddress}
            </div>
          </div>

          <div className="wallet-detail-item">
            <div className="wallet-detail-label">{symbol} Balance</div>
            <div className="wallet-detail-value">
              {balance} {symbol}
            </div>
          </div>

          <div className="wallet-detail-item">
            <div className="wallet-detail-label">Network</div>
            <div className="wallet-detail-value">{network}</div>
          </div>

          <div className="wallet-detail-item">
            <div className="wallet-detail-label">Chain ID</div>
            <div className="wallet-detail-value">{chainId}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
