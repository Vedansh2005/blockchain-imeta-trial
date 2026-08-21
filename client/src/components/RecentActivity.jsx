import { getExplorerTxLink } from '../config/tokenConfig';

export default function RecentActivity({ transactions, onClearHistory }) {
  return (
    <div className="simple-card glass-panel activity-card">
      <div className="simple-card-header">
        <div>
          <h3 className="simple-card-title">Recent Transactions</h3>
          <p className="simple-card-sub">Your token transfers and on-chain activity</p>
        </div>

        {transactions && transactions.length > 0 && onClearHistory && (
          <button className="btn-clear-subtle" onClick={onClearHistory} title="Clear history">
            Clear
          </button>
        )}
      </div>

      {!transactions || transactions.length === 0 ? (
        <div className="activity-empty-state">
          <span className="empty-icon">💎</span>
          <div className="empty-title">No transactions yet</div>
          <div className="empty-desc">Send or receive APXVD tokens to see live records here.</div>
        </div>
      ) : (
        <div className="clean-tx-list">
          {transactions.map((tx, idx) => {
            const explorerUrl = tx.hash ? getExplorerTxLink(tx.chainId || '97', tx.hash) : '';
            return (
              <div key={idx} className="clean-tx-item">
                <div className="tx-left-col">
                  <div className="tx-type-avatar">
                    {tx.symbol === 'APXVD' ? '💎' : '↗'}
                  </div>
                  <div>
                    <div className="tx-amount-row">
                      <span className="tx-amount-main">{tx.amount}</span>
                      <span className="tx-badge">{tx.type || 'Transfer'}</span>
                    </div>
                    <div className="tx-to-sub font-mono">
                      To: {typeof tx.to === 'string' && tx.to.startsWith('0x') && tx.to.length > 12
                        ? `${tx.to.substring(0, 6)}...${tx.to.substring(tx.to.length - 4)}`
                        : tx.to}
                    </div>
                  </div>
                </div>

                <div className="tx-right-col">
                  <span className="tx-time-sub font-mono">{tx.timestamp || 'Just now'}</span>
                  {explorerUrl && (
                    <a
                      href={explorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="tx-explorer-link"
                    >
                      BscScan ↗
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
