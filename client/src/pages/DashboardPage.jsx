import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import WalletCard from '../components/WalletCard';
import SendCryptoWidget from '../components/SendCryptoWidget';
import ContractInteraction from '../components/ContractInteraction';
import RecentActivity from '../components/RecentActivity';
import '../styles/dashboard.css';

const NETWORK_MAP = {
  '1': { name: 'Ethereum Mainnet', symbol: 'ETH' },
  '5': { name: 'Goerli Testnet', symbol: 'ETH' },
  '11155111': { name: 'Sepolia Testnet', symbol: 'ETH' },
  '56': { name: 'BNB Smart Chain', symbol: 'BNB' },
  '97': { name: 'BNB Testnet', symbol: 'tBNB' },
  '137': { name: 'Polygon Mainnet', symbol: 'POL' },
  '31337': { name: 'Hardhat Localhost', symbol: 'ETH' },
};

export default function DashboardPage() {
  const { user } = useAuth();

  // Wallet State
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('0.0000');
  const [network, setNetwork] = useState('--');
  const [chainId, setChainId] = useState('--');
  const [symbol, setSymbol] = useState('ETH');

  // Transactions & Toasts
  const [transactions, setTransactions] = useState([]);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const updateWalletInfo = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const bal = await provider.getBalance(address);
      const net = await provider.getNetwork();

      const chainIdStr = net.chainId.toString();
      const netInfo = NETWORK_MAP[chainIdStr] || { name: net.name, symbol: 'ETH' };

      setIsConnected(true);
      setAccount(address);
      setBalance(parseFloat(ethers.formatEther(bal)).toFixed(4));
      setNetwork(netInfo.name);
      setChainId(chainIdStr);
      setSymbol(netInfo.symbol);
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
      localStorage.setItem('wallet_connected', 'true');
      await updateWalletInfo();
      showToast('🦊 MetaMask connected successfully!');
    } catch (err) {
      console.error('Connection error:', err);
    }
  };

  const disconnectWallet = async () => {
    localStorage.setItem('wallet_connected', 'false');
    setIsConnected(false);
    setAccount('');
    setBalance('0.0000');
    setNetwork('--');
    setChainId('--');
    setSymbol('ETH');

    // Optionally try revoking permission in MetaMask if supported
    if (window.ethereum?.request) {
      try {
        await window.ethereum.request({
          method: 'wallet_revokePermissions',
          params: [{ eth_accounts: {} }],
        });
      } catch {
        // Fallback: local session state reset is already handled
      }
    }

    showToast('Wallet disconnected.');
  };

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0 && localStorage.getItem('wallet_connected') === 'true') {
        updateWalletInfo();
      } else {
        setIsConnected(false);
        setAccount('');
        setBalance('0.0000');
        setNetwork('--');
        setChainId('--');
      }
    };

    const handleChainChanged = () => {
      if (localStorage.getItem('wallet_connected') === 'true') {
        updateWalletInfo();
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Auto-connect ONLY if user previously connected in this session
    if (localStorage.getItem('wallet_connected') === 'true') {
      window.ethereum.request({ method: 'eth_accounts' }).then((accs) => {
        if (accs.length > 0) updateWalletInfo();
      });
    }

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [updateWalletInfo]);

  const handleTransactionSuccess = (tx) => {
    setTransactions((prev) => [tx, ...prev]);
    showToast(`✅ Sent ${tx.amount} ${tx.symbol}!`);
    updateWalletInfo();
  };

  const firstName = user?.name?.split(' ')[0] || 'Web3 Explorer';
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recent';

  return (
    <div className="dashboard-root">
      <Navbar
        currentNetwork={network}
        chainId={chainId}
        isWalletConnected={isConnected}
      />

      <main className="dashboard-main">
        {/* Top Welcome & Headline */}
        <div className="dash-welcome-row">
          <div>
            <h1 className="dash-welcome-heading">
              Welcome back, <span className="gradient-text">{firstName}</span> 👋
            </h1>
            <p className="dash-welcome-lead">
              Your decentralized finance control center & multi-chain terminal.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              className="btn-modern btn-modern-secondary"
              onClick={updateWalletInfo}
              disabled={!isConnected}
              title="Refresh balances"
            >
              <span>🔄 Refresh</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Overview Banners */}
        <div className="stats-banner-grid">
          <div className="stat-item-box glass-panel">
            <div className="stat-box-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              👤
            </div>
            <div>
              <div className="stat-box-label">User Account</div>
              <div className="stat-box-value" style={{ fontSize: '0.95rem' }}>
                {user?.email || 'Logged In'}
              </div>
            </div>
          </div>

          <div className="stat-item-box glass-panel">
            <div className="stat-box-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7' }}>
              📅
            </div>
            <div>
              <div className="stat-box-label">Member Since</div>
              <div className="stat-box-value">{memberSince}</div>
            </div>
          </div>

          <div className="stat-item-box glass-panel">
            <div className="stat-box-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#67e8f9' }}>
              🌐
            </div>
            <div>
              <div className="stat-box-label">Connected Network</div>
              <div className="stat-box-value" style={{ fontSize: '1rem' }}>
                {network}
              </div>
            </div>
          </div>

          <div className="stat-item-box glass-panel">
            <div className="stat-box-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fcd34d' }}>
              🛡️
            </div>
            <div>
              <div className="stat-box-label">Security Protocol</div>
              <div className="stat-box-value" style={{ fontSize: '1rem', color: '#a7f3d0' }}>
                JWT + SSL Active
              </div>
            </div>
          </div>
        </div>

        {/* Wallet Big Hero Card */}
        <WalletCard
          isConnected={isConnected}
          account={account}
          balance={balance}
          network={network}
          chainId={chainId}
          symbol={symbol}
          onConnect={connectWallet}
          onDisconnect={disconnectWallet}
          onCopyAddress={showToast}
        />

        {/* Two-Column Interactive Row: Quick Transfer + Smart Contract */}
        <div className="interactive-columns-grid">
          <SendCryptoWidget
            isConnected={isConnected}
            symbol={symbol}
            onTransactionSuccess={handleTransactionSuccess}
          />

          <ContractInteraction
            isConnected={isConnected}
            userAddress={account}
          />

          {/* Live Activity Feed */}
          <RecentActivity transactions={transactions} />
        </div>
      </main>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="toast-container">
          <div className="toast">
            <span>⚡</span>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
