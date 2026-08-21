import { useState, useEffect } from 'react';

const CHAINS = [
  { id: '97', name: 'BNB Smart Chain Testnet', rpc: 'https://data-seed-prebsc-1-s1.binance.org', latency: 28, block: 43910245, isMain: true },
  { id: '56', name: 'BNB Smart Chain Mainnet', rpc: 'https://bsc-dataseed.binance.org', latency: 32, block: 38910245 },
  { id: '11155111', name: 'Sepolia Testnet', rpc: 'https://rpc.sepolia.org', latency: 45, block: 5410982 },
  { id: '31337', name: 'Hardhat Localhost', rpc: 'http://127.0.0.1:8545', latency: 3, block: 45 },
];

export default function NetworkStatusWidget({ currentChainId }) {
  const [chains, setChains] = useState(CHAINS);
  const [selectedChainId, setSelectedChainId] = useState(currentChainId || '97');
  const [liveBlock, setLiveBlock] = useState(43910245);

  useEffect(() => {
    if (currentChainId) setSelectedChainId(currentChainId);
  }, [currentChainId]);

  // Simulate block tick
  useEffect(() => {
    const blockInterval = setInterval(() => {
      setLiveBlock((prev) => prev + 1);
      setChains((prev) =>
        prev.map((c) => ({
          ...c,
          block: c.block + 1,
          latency: Math.max(2, Math.round(c.latency + (Math.random() * 4 - 2))),
        }))
      );
    }, 5000);

    return () => clearInterval(blockInterval);
  }, []);

  const handleSwitchNetwork = async (chain) => {
    setSelectedChainId(chain.id);
    if (window.ethereum) {
      const hexChainId = '0x' + parseInt(chain.id).toString(16);
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: hexChainId }],
        });
      } catch (err) {
        console.warn('Network switch:', err.message);
      }
    }
  };

  return (
    <div className="simple-card glass-panel node-clean-card">
      <div className="simple-card-header">
        <div>
          <h3 className="simple-card-title">Network & Node Status</h3>
          <p className="simple-card-sub">Multi-chain node health & RPC latency</p>
        </div>

        <div className="clean-status-tag">
          <span className="status-dot online"></span>
          <span>EVM Synced</span>
        </div>
      </div>

      {/* Block Pulse Header */}
      <div className="clean-block-banner font-mono">
        <div className="block-banner-item">
          <span className="block-item-lbl">Latest Block</span>
          <span className="block-item-val font-heading">#{liveBlock.toLocaleString()}</span>
        </div>
        <div className="block-banner-item">
          <span className="block-item-lbl">Block Time</span>
          <span className="block-item-val font-heading">~3.0s</span>
        </div>
        <div className="block-banner-item">
          <span className="block-item-lbl">Consensus</span>
          <span className="block-item-val">PoSA (BNB)</span>
        </div>
      </div>

      {/* Chain Table */}
      <div className="clean-chain-list">
        {chains.map((chain) => {
          const isCurrent = (selectedChainId === chain.id) || (currentChainId === chain.id);
          return (
            <div key={chain.id} className={`clean-chain-row ${isCurrent ? 'active' : ''}`}>
              <div className="chain-row-left">
                <span className={`chain-indicator-dot ${chain.latency < 40 ? 'fast' : 'med'}`}></span>
                <div>
                  <div className="chain-title-txt">
                    {chain.name}
                    {isCurrent && <span className="current-badge">Active</span>}
                  </div>
                  <div className="chain-sub-txt font-mono">Chain ID: {chain.id} · {chain.latency}ms ping</div>
                </div>
              </div>

              <button
                type="button"
                className="btn-switch-clean"
                onClick={() => handleSwitchNetwork(chain)}
                disabled={isCurrent}
              >
                {isCurrent ? 'Connected' : 'Switch'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
