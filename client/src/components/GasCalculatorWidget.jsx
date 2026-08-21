import { useState } from 'react';

const TX_TYPES = [
  { id: 'eth_transfer', name: 'ETH Transfer', gasLimit: 21000, icon: '⟠' },
  { id: 'erc20_transfer', name: 'ERC-20 Token Transfer', gasLimit: 65000, icon: '💵' },
  { id: 'dex_swap', name: 'Uniswap V3 Swap', gasLimit: 145000, icon: '🔄' },
  { id: 'nft_mint', name: 'ERC-721 NFT Mint', gasLimit: 180000, icon: '🖼️' },
  { id: 'contract_deploy', name: 'Contract Deployment', gasLimit: 1200000, icon: '📜' },
];

export default function GasCalculatorWidget() {
  const [selectedTx, setSelectedTx] = useState(TX_TYPES[2]); // default to swap
  const [gwei, setGwei] = useState(25);
  const [ethPrice, setEthPrice] = useState(3420);

  // Gas calculation: gasLimit * gwei * 1e-9 = ETH
  const totalEth = (selectedTx.gasLimit * gwei * 1e-9).toFixed(6);
  const totalUsd = (parseFloat(totalEth) * ethPrice).toFixed(2);

  return (
    <div className="glass-panel widget-card">
      <div className="widget-header">
        <div className="widget-title-wrap">
          <div className="widget-icon" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}>
            ⛽
          </div>
          <div>
            <h3 className="widget-title">Web3 Gas Fee & Cost Estimator</h3>
            <p className="widget-desc">Calculate exact transaction costs across actions</p>
          </div>
        </div>

        <div className="gas-gwei-badge font-mono">
          {gwei} Gwei
        </div>
      </div>

      {/* Transaction Type Selectors */}
      <div className="tx-type-pills">
        {TX_TYPES.map((tx) => (
          <button
            key={tx.id}
            className={`tx-pill-btn ${selectedTx.id === tx.id ? 'active' : ''}`}
            onClick={() => setSelectedTx(tx)}
          >
            <span>{tx.icon}</span>
            <span>{tx.name}</span>
          </button>
        ))}
      </div>

      {/* Interactive Gas Slider */}
      <div className="gas-slider-box">
        <div className="slider-header">
          <span>Gas Price (Base + Priority Fee)</span>
          <span className="slider-val-txt font-mono">{gwei} Gwei</span>
        </div>
        <input
          type="range"
          min="5"
          max="120"
          value={gwei}
          onChange={(e) => setGwei(Number(e.target.value))}
          className="gas-range-slider"
        />
        <div className="slider-ticks">
          <span>5 (Eco)</span>
          <span>25 (Standard)</span>
          <span>60 (Fast)</span>
          <span>120 (Extreme)</span>
        </div>
      </div>

      {/* Big Cost Display Result */}
      <div className="gas-cost-result-card">
        <div className="cost-result-col">
          <span className="cost-result-lbl">Estimated Gas Cost (ETH)</span>
          <span className="cost-result-val font-mono">{totalEth} ETH</span>
        </div>
        <div className="cost-result-divider"></div>
        <div className="cost-result-col">
          <span className="cost-result-lbl">Estimated Fiat (USD)</span>
          <span className="cost-result-val usd-val font-mono">${totalUsd}</span>
        </div>
      </div>
    </div>
  );
}
