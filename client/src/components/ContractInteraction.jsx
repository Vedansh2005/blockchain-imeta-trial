import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

const LOCK_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
const LOCK_ABI = [
  'function unlockTime() view returns (uint256)',
  'function owner() view returns (address)',
  'function withdraw()',
];

export default function ContractInteraction({ isConnected, userAddress }) {
  const [contractData, setContractData] = useState({
    address: LOCK_ADDRESS,
    balance: '0',
    unlockTime: '--',
    owner: '--',
    isUnlocked: false,
  });
  const [loading, setLoading] = useState(false);
  const [withdrawStatus, setWithdrawStatus] = useState('');

  const fetchContractDetails = useCallback(async () => {
    if (!window.ethereum || !isConnected) return;
    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      
      // Get contract balance
      const bal = await provider.getBalance(LOCK_ADDRESS);
      const contract = new ethers.Contract(LOCK_ADDRESS, LOCK_ABI, provider);

      try {
        const [uTime, ownerAddr] = await Promise.all([
          contract.unlockTime(),
          contract.owner(),
        ]);

        const uTimeNum = Number(uTime);
        const unlockDate = new Date(uTimeNum * 1000).toLocaleString();
        const isPast = Date.now() >= uTimeNum * 1000;

        setContractData({
          address: LOCK_ADDRESS,
          balance: parseFloat(ethers.formatEther(bal)).toFixed(4),
          unlockTime: unlockDate,
          owner: ownerAddr,
          isUnlocked: isPast,
        });
      } catch {
        // If contract not deployed on this network
        setContractData((prev) => ({
          ...prev,
          balance: parseFloat(ethers.formatEther(bal)).toFixed(4),
          unlockTime: 'Not Deployed on this Chain',
          owner: '--',
          isUnlocked: false,
        }));
      }
    } catch (err) {
      console.error('Error fetching contract data:', err);
    } finally {
      setLoading(false);
    }
  }, [isConnected]);

  useEffect(() => {
    if (isConnected) {
      fetchContractDetails();
    }
  }, [isConnected, fetchContractDetails]);

  const handleWithdraw = async () => {
    if (!window.ethereum) return;
    try {
      setWithdrawStatus('Sending withdrawal transaction to MetaMask...');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(LOCK_ADDRESS, LOCK_ABI, signer);

      const tx = await contract.withdraw();
      await tx.wait();
      setWithdrawStatus('✅ Withdrawal completed successfully!');
      fetchContractDetails();
    } catch (err) {
      console.error(err);
      setWithdrawStatus(`❌ ${err.reason || err.message || 'Withdrawal failed'}`);
    }
  };

  const isOwner = userAddress && contractData.owner && userAddress.toLowerCase() === contractData.owner.toLowerCase();

  return (
    <div className="widget-card glass-panel">
      <div className="widget-header">
        <div className="widget-icon gradient-cyan">🔒</div>
        <div>
          <h3 className="widget-title">Lock.sol Smart Contract</h3>
          <p className="widget-subtitle">Time-locked Vault deployed on Hardhat</p>
        </div>
      </div>

      <div className="contract-status-grid">
        <div className="contract-field-box">
          <span className="contract-field-title">Contract Address</span>
          <span className="contract-field-value mono" title={contractData.address}>
            {contractData.address.substring(0, 8)}...{contractData.address.substring(contractData.address.length - 6)}
          </span>
        </div>

        <div className="contract-field-box">
          <span className="contract-field-title">Locked Vault Balance</span>
          <span className="contract-field-value mono gradient-text">
            {contractData.balance} ETH
          </span>
        </div>

        <div className="contract-field-box">
          <span className="contract-field-title">Unlock Date</span>
          <span className="contract-field-value" style={{ fontSize: '0.85rem' }}>
            {contractData.unlockTime}
          </span>
        </div>

        <div className="contract-field-box">
          <span className="contract-field-title">Contract Owner</span>
          <span className="contract-field-value mono" title={contractData.owner}>
            {contractData.owner !== '--'
              ? `${contractData.owner.substring(0, 6)}...${contractData.owner.substring(contractData.owner.length - 4)}`
              : '--'}
            {isOwner && <span className="owner-tag">YOU</span>}
          </span>
        </div>
      </div>

      {withdrawStatus && (
        <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: withdrawStatus.startsWith('✅') ? '#6ee7b7' : '#fca5a5' }}>
          {withdrawStatus}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
        <button
          className="btn-modern btn-modern-secondary"
          style={{ flex: 1 }}
          onClick={fetchContractDetails}
          disabled={loading || !isConnected}
        >
          {loading ? 'Refreshing...' : '🔄 Refresh State'}
        </button>

        {isOwner && (
          <button
            className="btn-modern btn-modern-primary"
            style={{ flex: 1 }}
            onClick={handleWithdraw}
            disabled={!contractData.isUnlocked}
          >
            {contractData.isUnlocked ? '🔓 Withdraw ETH' : '⏳ Locked'}
          </button>
        )}
      </div>
    </div>
  );
}
