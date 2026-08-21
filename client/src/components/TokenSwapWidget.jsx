import { useState } from 'react';

const TOKENS = [
  { symbol: 'APXVD', name: 'Apex Vedansh', rateUSD: 1.50, icon: '💎' },
  { symbol: 'BNB', name: 'BNB Chain', rateUSD: 585.10, icon: '⚡' },
  { symbol: 'ETH', name: 'Ethereum', rateUSD: 3420, icon: '⟠' },
  { symbol: 'USDT', name: 'Tether USD', rateUSD: 1.00, icon: '💵' },
  { symbol: 'USDC', name: 'USD Coin', rateUSD: 1.00, icon: '💲' },
];

export default function TokenSwapWidget({ isConnected, onTransactionSuccess }) {
  const [fromToken, setFromToken] = useState('BNB');
  const [toToken, setToToken] = useState('APXVD');
  const [fromAmount, setFromAmount] = useState('1');
  const [slippage, setSlippage] = useState('0.5');
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapSuccess, setSwapSuccess] = useState(false);

  const fromData = TOKENS.find((t) => t.symbol === fromToken);
  const toData = TOKENS.find((t) => t.symbol === toToken);

  const numFrom = parseFloat(fromAmount) || 0;
  const convertedAmount = numFrom > 0 && fromData && toData
    ? ((numFrom * fromData.rateUSD) / toData.rateUSD).toFixed(2)
    : '0.00';

  const exchangeRate = fromData && toData
    ? (fromData.rateUSD / toData.rateUSD).toFixed(2)
    : '1';

  const handleFlipTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
  };

  const handleExecuteSwap = () => {
    if (numFrom <= 0) return;
    setIsSwapping(true);
    setSwapSuccess(false);

    setTimeout(() => {
      setIsSwapping(false);
      setSwapSuccess(true);

      if (onTransactionSuccess) {
        onTransactionSuccess({
          hash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          to: `DEX Liquidity Pool (PancakeSwap / APXVD)`,
          amount: `${fromAmount} ${fromToken} → ${convertedAmount} ${toToken}`,
          symbol: 'SWAP',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Confirmed',
          type: 'DEX Swap',
        });
      }

      setTimeout(() => setSwapSuccess(false), 3500);
    }, 1500);
  };

  return (
    <div className="simple-card glass-panel swap-clean-card">
      <div className="simple-card-header">
        <div>
          <h3 className="simple-card-title">Token Swap</h3>
          <p className="simple-card-sub">Instant zero-slippage decentralized exchange</p>
        </div>

        {/* Slippage Settings */}
        <div className="clean-slippage-pills">
          {['0.1', '0.5', '1.0'].map((s) => (
            <button
              key={s}
              type="button"
              className={`slip-btn ${slippage === s ? 'active' : ''}`}
              onClick={() => setSlippage(s)}
            >
              {s}%
            </button>
          ))}
        </div>
      </div>

      <div className="swap-clean-form">
        {/* From Box */}
        <div className="clean-swap-box">
          <div className="swap-box-top">
            <span className="swap-box-title">You Pay</span>
            <span className="swap-box-sub font-mono">≈ ${(numFrom * (fromData?.rateUSD || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="swap-box-row">
            <input
              type="number"
              className="clean-swap-input font-mono"
              value={fromAmount}
              placeholder="0.0"
              onChange={(e) => setFromAmount(e.target.value)}
              min="0"
              step="any"
            />
            <select
              className="clean-token-select"
              value={fromToken}
              onChange={(e) => {
                if (e.target.value === toToken) handleFlipTokens();
                else setFromToken(e.target.value);
              }}
            >
              {TOKENS.map((t) => (
                <option key={t.symbol} value={t.symbol}>
                  {t.icon} {t.symbol}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Flip Divider Button */}
        <div className="clean-swap-flip-wrap">
          <button type="button" className="btn-flip-clean" onClick={handleFlipTokens} title="Switch tokens">
            ⇅
          </button>
        </div>

        {/* To Box */}
        <div className="clean-swap-box">
          <div className="swap-box-top">
            <span className="swap-box-title">You Receive</span>
            <span className="swap-box-sub font-mono">≈ ${(parseFloat(convertedAmount) * (toData?.rateUSD || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="swap-box-row">
            <input
              type="text"
              className="clean-swap-input font-mono"
              value={convertedAmount}
              readOnly
            />
            <select
              className="clean-token-select"
              value={toToken}
              onChange={(e) => {
                if (e.target.value === fromToken) handleFlipTokens();
                else setToToken(e.target.value);
              }}
            >
              {TOKENS.map((t) => (
                <option key={t.symbol} value={t.symbol}>
                  {t.icon} {t.symbol}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Rate Summary */}
        <div className="clean-rate-summary font-mono">
          <span>1 {fromToken} = {exchangeRate} {toToken}</span>
          <span className="gas-est-tag">Est. Gas: &lt;$0.05</span>
        </div>

        {/* Action Button */}
        <button
          type="button"
          className="btn-modern btn-modern-primary simple-submit-btn"
          onClick={handleExecuteSwap}
          disabled={isSwapping || numFrom <= 0}
        >
          {isSwapping ? (
            <>
              <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
              <span>Routing Swap on Chain...</span>
            </>
          ) : swapSuccess ? (
            <span>✓ Swap Completed Successfully!</span>
          ) : (
            <span>Swap Tokens ⚡</span>
          )}
        </button>
      </div>
    </div>
  );
}
