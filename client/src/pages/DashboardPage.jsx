import { useState, useEffect, useCallback, useRef } from 'react';
import { ethers } from 'ethers';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import WalletCard from '../components/WalletCard';
import SendCryptoWidget from '../components/SendCryptoWidget';
import ReceiveTokensWidget from '../components/ReceiveTokensWidget';
import RecentActivity from '../components/RecentActivity';
import MarketWatchWidget from '../components/MarketWatchWidget';
import TokenSwapWidget from '../components/TokenSwapWidget';
import NetworkStatusWidget from '../components/NetworkStatusWidget';
import NftGalleryWidget from '../components/NftGalleryWidget';
import LoadingScreen from '../components/LoadingScreen';
import { APXVD_CONFIG, getApxvdAddress } from '../config/tokenConfig';
import '../styles/dashboard.css';

const NETWORK_MAP = {
  '1': { name: 'Ethereum Mainnet', symbol: 'ETH' },
  '5': { name: 'Goerli Testnet', symbol: 'ETH' },
  '11155111': { name: 'Sepolia Testnet', symbol: 'ETH' },
  '56': { name: 'BNB Smart Chain', symbol: 'BNB' },
  '97': { name: 'BNB Smart Chain Testnet', symbol: 'tBNB' },
  '137': { name: 'Polygon Mainnet', symbol: 'POL' },
  '31337': { name: 'Hardhat Localhost', symbol: 'ETH' },
};

export default function DashboardPage() {
  const { user } = useAuth();

  // Active Tab: 'transfer' | 'market' | 'explore'
  const [activeTab, setActiveTab] = useState('transfer');

  // Modals
  const [showLoaderPreview, setShowLoaderPreview] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);

  // Wallet State
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('0.0000');
  const [apxvdBalance, setApxvdBalance] = useState('0.0000');
  const [network, setNetwork] = useState('--');
  const [chainId, setChainId] = useState('97');
  const [symbol, setSymbol] = useState('tBNB');

  // Transactions Persistence
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('imeta_tx_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });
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
      const netInfo = NETWORK_MAP[chainIdStr] || { name: net.name, symbol: 'tBNB' };

      // Query APXVD Custom Token Balance
      const tokenAddress = getApxvdAddress(chainIdStr);
      let tokenBalFormatted = '0.00';
      try {
        const tokenContract = new ethers.Contract(tokenAddress, APXVD_CONFIG.abi, provider);
        const tokenBalRaw = await tokenContract.balanceOf(address);
        tokenBalFormatted = parseFloat(ethers.formatUnits(tokenBalRaw, APXVD_CONFIG.decimals)).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      } catch (tokenErr) {
        console.warn('Could not read APXVD balance on chain:', chainIdStr);
      }

      setIsConnected(true);
      setAccount(address);
      setBalance(parseFloat(ethers.formatEther(bal)).toFixed(4));
      setApxvdBalance(tokenBalFormatted);
      setNetwork(netInfo.name);
      setChainId(chainIdStr);
      setSymbol(netInfo.symbol);
    } catch (err) {
      console.error('Wallet update error:', err);
    }
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask is not installed.');
      return;
    }
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      localStorage.setItem('wallet_connected', 'true');
      await updateWalletInfo();
      showToast('🦊 MetaMask connected!');
    } catch (err) {
      console.error('Connection error:', err);
    }
  };

  const disconnectWallet = async () => {
    localStorage.setItem('wallet_connected', 'false');
    setIsConnected(false);
    setAccount('');
    setBalance('0.0000');
    setApxvdBalance('0.00');
    setNetwork('--');
    setChainId('97');
    setSymbol('tBNB');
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
        setApxvdBalance('0.00');
      }
    };

    const handleChainChanged = () => {
      if (localStorage.getItem('wallet_connected') === 'true') {
        updateWalletInfo();
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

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
    const updated = [tx, ...transactions];
    setTransactions(updated);
    localStorage.setItem('imeta_tx_history', JSON.stringify(updated));
    showToast(`✓ ${tx.amount} sent!`);
    updateWalletInfo();
  };

  const handleClearHistory = () => {
    setTransactions([]);
    localStorage.removeItem('imeta_tx_history');
    showToast('History cleared.');
  };

  const firstName = user?.name?.split(' ')[0] || 'Vedansh';

  const handleOpenSend = () => {
    setActiveTab('transfer');
    setTimeout(() => {
      document.getElementById('send-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="dashboard-root">
      {/* Intro Loader Preview Modal */}
      {showLoaderPreview && (
        <LoadingScreen
          isPreview={true}
          onClose={() => setShowLoaderPreview(false)}
        />
      )}

      {/* Receive Modal Popup */}
      {showReceiveModal && (
        <ReceiveTokensWidget
          isConnected={isConnected}
          userAddress={account}
          chainId={chainId}
          onToast={showToast}
          isModal={true}
          onClose={() => setShowReceiveModal(false)}
        />
      )}

      <Navbar
        currentNetwork={network}
        chainId={chainId}
        isWalletConnected={isConnected}
        onOpenLoaderPreview={() => setShowLoaderPreview(true)}
      />

      <main className="dashboard-main-clean">
        {/* Welcome Row */}
        <div className="dash-clean-header">
          <div>
            <h1 className="dash-clean-greeting">
              Welcome, <span className="gradient-text">{firstName}</span> 👋
            </h1>
            <p className="dash-clean-sub">
              Manage and transfer your <strong style={{ color: '#c7d2fe' }}>Apex Vedansh (APXVD)</strong> tokens.
            </p>
          </div>

          <button
            className="btn-refresh-clean"
            onClick={updateWalletInfo}
            disabled={!isConnected}
            title="Refresh balance"
          >
            <span>🔄 Refresh</span>
          </button>
        </div>

        {/* Hero Card */}
        <WalletCard
          isConnected={isConnected}
          account={account}
          balance={balance}
          apxvdBalance={apxvdBalance}
          network={network}
          chainId={chainId}
          symbol={symbol}
          onConnect={connectWallet}
          onDisconnect={disconnectWallet}
          onCopyAddress={showToast}
          onOpenSend={handleOpenSend}
          onOpenReceive={() => setShowReceiveModal(true)}
        />

        {/* Clean 3-Tab Filter */}
        <div className="clean-tabs-bar">
          <button
            className={`clean-tab-btn ${activeTab === 'transfer' ? 'active' : ''}`}
            onClick={() => setActiveTab('transfer')}
          >
            <span>💸 Transfer & Activity</span>
          </button>
          <button
            className={`clean-tab-btn ${activeTab === 'market' ? 'active' : ''}`}
            onClick={() => setActiveTab('market')}
          >
            <span>📊 Market & Swap</span>
          </button>
          <button
            className={`clean-tab-btn ${activeTab === 'explore' ? 'active' : ''}`}
            onClick={() => setActiveTab('explore')}
          >
            <span>🌐 Node & Collectibles</span>
          </button>
        </div>

        {/* Tab 1: Transfer & Activity */}
        {activeTab === 'transfer' && (
          <div className="clean-grid-two-col">
            <SendCryptoWidget
              isConnected={isConnected}
              symbol={symbol}
              chainId={chainId}
              apxvdBalance={apxvdBalance}
              nativeBalance={balance}
              onTransactionSuccess={handleTransactionSuccess}
              onToast={showToast}
            />

            <RecentActivity
              transactions={transactions}
              onClearHistory={handleClearHistory}
            />
          </div>
        )}

        {/* Tab 2: Market & Swap */}
        {activeTab === 'market' && (
          <div className="clean-grid-two-col">
            <MarketWatchWidget />
            <TokenSwapWidget
              isConnected={isConnected}
              onTransactionSuccess={handleTransactionSuccess}
            />
          </div>
        )}

        {/* Tab 3: Node & Collectibles */}
        {activeTab === 'explore' && (
          <div className="clean-grid-two-col">
            <NetworkStatusWidget currentChainId={chainId} />
            <NftGalleryWidget
              isConnected={isConnected}
              onTransactionSuccess={handleTransactionSuccess}
            />
          </div>
        )}
      </main>

      {/* Floating Toast */}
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
