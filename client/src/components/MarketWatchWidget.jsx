import { useState, useEffect } from 'react';

const INITIAL_TOKENS = [
  { id: 'apxvd', symbol: 'APXVD', name: 'Apex Vedansh', price: 1.50, change: 12.45, spark: [12, 14, 15, 18, 20, 22, 25] },
  { id: 'bnb', symbol: 'BNB', name: 'BNB Chain', price: 585.10, change: 0.85, spark: [40, 41, 40, 42, 43, 44, 45] },
  { id: 'eth', symbol: 'ETH', name: 'Ethereum', price: 3420.50, change: 3.42, spark: [28, 30, 31, 35, 34, 38, 42] },
  { id: 'btc', symbol: 'Bitcoin', symbolCode: 'BTC', name: 'Bitcoin', price: 67890.00, change: 2.15, spark: [60, 62, 61, 65, 64, 66, 67] },
  { id: 'sol', symbol: 'SOL', name: 'Solana', price: 178.20, change: -1.24, spark: [30, 29, 32, 28, 27, 26, 25] },
  { id: 'matic', symbol: 'POL', name: 'Polygon', price: 0.584, change: 5.60, spark: [10, 11, 13, 12, 14, 15, 17] },
];

export default function MarketWatchWidget() {
  const [tokens, setTokens] = useState(INITIAL_TOKENS);
  const [gasLevel, setGasLevel] = useState(24);
  const [currency, setCurrency] = useState('USD');

  // Simulate live price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setTokens((prev) =>
        prev.map((t) => {
          const delta = (Math.random() - 0.48) * (t.price * 0.003);
          const newPrice = Math.max(0.01, t.price + delta);
          const newChange = parseFloat((t.change + (Math.random() - 0.5) * 0.15).toFixed(2));
          const newSpark = [...t.spark.slice(1), Math.round(t.spark[t.spark.length - 1] + (Math.random() * 3 - 1.5))];
          return { ...t, price: newPrice, change: newChange, spark: newSpark };
        })
      );
      setGasLevel((prev) => Math.max(14, Math.round(prev + (Math.random() * 2 - 1))));
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const currencySymbols = { USD: '$', EUR: '€', INR: '₹' };
  const currencyRates = { USD: 1, EUR: 0.92, INR: 86.5 };

  return (
    <div className="simple-card glass-panel market-clean-card">
      <div className="simple-card-header">
        <div>
          <h3 className="simple-card-title">Live Market Rates</h3>
          <p className="simple-card-sub">Real-time oracle prices & network gas</p>
        </div>

        {/* Currency & Gas Header */}
        <div className="market-header-right">
          <span className="gas-indicator-tag font-mono">⛽ {gasLevel} Gwei</span>
          <div className="clean-cur-pills">
            {['USD', 'EUR', 'INR'].map((cur) => (
              <button
                key={cur}
                type="button"
                className={`cur-pill-btn ${currency === cur ? 'active' : ''}`}
                onClick={() => setCurrency(cur)}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clean Tokens List */}
      <div className="market-clean-list">
        {tokens.map((token) => {
          const convertedPrice = (token.price * currencyRates[currency]).toLocaleString(undefined, {
            minimumFractionDigits: token.price < 1 ? 4 : 2,
            maximumFractionDigits: token.price < 1 ? 4 : 2,
          });
          const isPositive = token.change >= 0;

          // Generate sparkline path
          const minSpark = Math.min(...token.spark);
          const maxSpark = Math.max(...token.spark) || 1;
          const points = token.spark
            .map((v, i) => {
              const x = (i / (token.spark.length - 1)) * 46;
              const y = 16 - ((v - minSpark) / (maxSpark - minSpark || 1)) * 12;
              return `${x},${y}`;
            })
            .join(' ');

          return (
            <div key={token.id} className="market-row-item">
              <div className="market-token-info">
                <div className="token-icon-circle">
                  {token.id === 'apxvd' ? '💎' : token.symbol.substring(0, 3)}
                </div>
                <div>
                  <div className="token-name-bold">{token.name}</div>
                  <div className="token-symbol-sub font-mono">{token.symbol}</div>
                </div>
              </div>

              {/* Sparkline mini chart */}
              <div className="sparkline-wrap">
                <svg width="46" height="18" className="spark-svg">
                  <polyline
                    fill="none"
                    stroke={isPositive ? '#10b981' : '#ef4444'}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                </svg>
              </div>

              <div className="market-price-info">
                <div className="price-main font-mono">
                  {currencySymbols[currency]}{convertedPrice}
                </div>
                <div className={`price-change-pill ${isPositive ? 'pos' : 'neg'}`}>
                  {isPositive ? '+' : ''}{token.change}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
