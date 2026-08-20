import { useState } from 'react';
import { ethers } from 'ethers';

export default function SendCryptoWidget({ isConnected, symbol, onTransactionSuccess }) {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setTxHash('');

    if (!isConnected) {
      setError('Please connect your MetaMask wallet first.');
      return;
    }

    if (!recipient.trim() || !amount.trim()) {
      setError('Please provide both recipient address and amount.');
      return;
    }

    if (!ethers.isAddress(recipient.trim())) {
      setError('Invalid recipient Ethereum/EVM address.');
      return;
    }

    if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    try {
      setIsSending(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const tx = await signer.sendTransaction({
        to: recipient.trim(),
        value: ethers.parseEther(amount.toString()),
      });

      setTxHash(tx.hash);
      const receipt = await tx.wait();

      if (onTransactionSuccess) {
        onTransactionSuccess({
          hash: tx.hash,
          to: recipient.trim(),
          amount: amount,
          symbol: symbol || 'ETH',
          blockNumber: receipt?.blockNumber,
          timestamp: new Date().toLocaleTimeString(),
        });
      }

      setRecipient('');
      setAmount('');
    } catch (err) {
      console.error(err);
      setError(err.reason || err.message || 'Transaction rejected or failed.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="widget-card glass-panel">
      <div className="widget-header">
        <div className="widget-icon gradient-amber">💸</div>
        <div>
          <h3 className="widget-title">Quick Transfer</h3>
          <p className="widget-subtitle">Send native {symbol || 'ETH'} to any address instantly</p>
        </div>
      </div>

      {error && (
        <div className="auth-alert-error" style={{ marginBottom: '1rem' }}>
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {txHash && (
        <div className="tx-success-banner" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>✅</span>
            <strong>Transaction Broadcasted!</strong>
          </div>
          <div className="tx-hash-preview" title={txHash}>
            Hash: {txHash.substring(0, 10)}...{txHash.substring(txHash.length - 8)}
          </div>
        </div>
      )}

      <form onSubmit={handleSend} className="transfer-form">
        <div className="form-input-group">
          <label className="form-input-label" htmlFor="recipient-address">
            Recipient Address
          </label>
          <input
            id="recipient-address"
            type="text"
            className="form-input mono"
            placeholder="0x71C... or friend's address"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={!isConnected || isSending}
          />
        </div>

        <div className="form-input-group">
          <label className="form-input-label" htmlFor="transfer-amount">
            <span>Amount ({symbol || 'ETH'})</span>
          </label>
          <div className="amount-input-wrapper">
            <input
              id="transfer-amount"
              type="number"
              step="any"
              min="0"
              className="form-input mono"
              placeholder="0.05"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={!isConnected || isSending}
            />
            <span className="currency-tag">{symbol || 'ETH'}</span>
          </div>
        </div>

        <button
          type="submit"
          className="btn-modern btn-modern-primary"
          disabled={!isConnected || isSending}
          style={{ width: '100%', marginTop: '0.5rem' }}
        >
          {isSending ? 'Confirming in MetaMask...' : `Transfer ${amount ? `${amount} ${symbol || 'ETH'}` : ''} →`}
        </button>
      </form>
    </div>
  );
}
