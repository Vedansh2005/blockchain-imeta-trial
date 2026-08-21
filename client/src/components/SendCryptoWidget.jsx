import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { APXVD_CONFIG, getApxvdAddress, getExplorerTxLink } from '../config/tokenConfig';

const PRESET_FRIENDS = [
  { name: 'Friend 1', address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' },
  { name: 'Friend 2', address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC' },
];

export default function SendCryptoWidget({
  isConnected,
  symbol,
  chainId,
  apxvdBalance,
  nativeBalance,
  onTransactionSuccess,
  onToast,
}) {
  const [selectedAsset, setSelectedAsset] = useState('APXVD'); // 'APXVD' or 'NATIVE'
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [friends, setFriends] = useState(PRESET_FRIENDS);

  // Load saved friends
  useEffect(() => {
    const saved = localStorage.getItem('saved_friends_book');
    if (saved) {
      try {
        setFriends(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleMaxClick = () => {
    if (selectedAsset === 'APXVD') {
      const cleanBal = apxvdBalance ? apxvdBalance.replace(/,/g, '') : '0';
      setAmount(cleanBal);
    } else {
      const maxNative = Math.max(0, parseFloat(nativeBalance || 0) - 0.002);
      setAmount(maxNative.toFixed(4));
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setTxHash('');

    if (!isConnected) {
      setError('Please connect your MetaMask wallet first.');
      return;
    }

    const cleanRecipient = recipient.trim();
    if (!cleanRecipient || !amount.trim()) {
      setError('Please provide recipient address and amount.');
      return;
    }

    if (!ethers.isAddress(cleanRecipient)) {
      setError('Invalid recipient 0x wallet address.');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    try {
      setIsSending(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const currentTokenAddress = getApxvdAddress(chainId);

      let tx;
      let assetSymbol = 'APXVD';

      if (selectedAsset === 'APXVD') {
        const tokenContract = new ethers.Contract(currentTokenAddress, APXVD_CONFIG.abi, signer);
        const parsedAmount = ethers.parseUnits(amount.toString(), APXVD_CONFIG.decimals);
        tx = await tokenContract.transfer(cleanRecipient, parsedAmount);
        assetSymbol = 'APXVD';
      } else {
        tx = await signer.sendTransaction({
          to: cleanRecipient,
          value: ethers.parseEther(amount.toString()),
        });
        assetSymbol = symbol || 'tBNB';
      }

      setTxHash(tx.hash);
      const receipt = await tx.wait();

      if (onTransactionSuccess) {
        onTransactionSuccess({
          hash: tx.hash,
          to: cleanRecipient,
          amount: `${amount} ${assetSymbol}`,
          symbol: assetSymbol,
          blockNumber: receipt?.blockNumber,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: selectedAsset === 'APXVD' ? 'Token Transfer' : 'Native Transfer',
          chainId: chainId,
        });
      }

      if (onToast) onToast(`Sent ${amount} ${assetSymbol} successfully!`);
      setAmount('');
    } catch (err) {
      console.error('Transfer error:', err);
      setError(err.reason || err.message || 'Transaction was rejected or failed.');
    } finally {
      setIsSending(false);
    }
  };

  const currentMax = selectedAsset === 'APXVD' ? apxvdBalance : nativeBalance;
  const currentAssetLabel = selectedAsset === 'APXVD' ? 'APXVD' : (symbol || 'tBNB');
  const explorerTxUrl = txHash ? getExplorerTxLink(chainId, txHash) : '';

  return (
    <div id="send-section" className="simple-card glass-panel">
      <div className="simple-card-header">
        <div>
          <h3 className="simple-card-title">Send Tokens</h3>
          <p className="simple-card-sub">Transfer APXVD tokens or BNB to friends</p>
        </div>

        {/* Clean Asset Selector */}
        <div className="clean-toggle-pill">
          <button
            type="button"
            className={`toggle-option ${selectedAsset === 'APXVD' ? 'active' : ''}`}
            onClick={() => setSelectedAsset('APXVD')}
          >
            💎 APXVD
          </button>
          <button
            type="button"
            className={`toggle-option ${selectedAsset === 'NATIVE' ? 'active' : ''}`}
            onClick={() => setSelectedAsset('NATIVE')}
          >
            ⚡ {symbol || 'tBNB'}
          </button>
        </div>
      </div>

      {error && (
        <div className="simple-alert-error">
          <span>⚠️ {error}</span>
        </div>
      )}

      {txHash && (
        <div className="simple-alert-success">
          <div>
            <strong>✓ Transfer Confirmed!</strong>
            <div className="tx-hash-line font-mono">{txHash.substring(0, 16)}...{txHash.substring(txHash.length - 8)}</div>
          </div>
          {explorerTxUrl && (
            <a href={explorerTxUrl} target="_blank" rel="noreferrer" className="simple-ext-link">
              View on BscScan ↗
            </a>
          )}
        </div>
      )}

      <form onSubmit={handleSend} className="simple-form">
        {/* Recipient Input */}
        <div className="form-group">
          <label className="form-label" htmlFor="send-recipient">Recipient Address</label>
          <input
            id="send-recipient"
            type="text"
            className="clean-input font-mono"
            placeholder="0x... Friend's wallet address"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={!isConnected || isSending}
            required
          />

          {/* Quick Friend Chips */}
          {friends.length > 0 && (
            <div className="quick-friend-chips">
              <span className="chips-hint">Quick fill:</span>
              {friends.map((f, i) => (
                <button
                  key={i}
                  type="button"
                  className="quick-chip"
                  onClick={() => setRecipient(f.address)}
                >
                  {f.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Amount Input */}
        <div className="form-group">
          <div className="form-label-split">
            <label className="form-label" htmlFor="send-amount">Amount</label>
            <span className="avail-hint">
              Available: <strong>{currentMax || '0'} {currentAssetLabel}</strong>
              <button type="button" className="max-text-btn" onClick={handleMaxClick} disabled={!isConnected || isSending}>
                MAX
              </button>
            </span>
          </div>

          <div className="input-with-tag">
            <input
              id="send-amount"
              type="number"
              step="any"
              min="0"
              className="clean-input font-mono"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={!isConnected || isSending}
              required
            />
            <span className="clean-input-tag">{currentAssetLabel}</span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="btn-modern btn-modern-primary simple-submit-btn"
          disabled={!isConnected || isSending || !amount || !recipient}
        >
          {isSending ? (
            <>
              <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
              <span>Confirming in MetaMask...</span>
            </>
          ) : (
            <span>Send {amount ? `${amount} ${currentAssetLabel}` : 'Tokens'} →</span>
          )}
        </button>
      </form>
    </div>
  );
}
