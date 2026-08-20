export default function RecentActivity({ transactions }) {
  return (
    <div className="widget-card glass-panel" style={{ gridColumn: '1 / -1' }}>
      <div className="widget-header">
        <div className="widget-icon gradient-emerald">📜</div>
        <div>
          <h3 className="widget-title">Live Transaction Activity</h3>
          <p className="widget-subtitle">Recent transfers and contract interactions</p>
        </div>
      </div>

      {(!transactions || transactions.length === 0) ? (
        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <span>💡 No transactions executed in this session yet. Try sending a quick transfer above!</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {transactions.map((tx, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1.15rem',
                background: 'rgba(11, 17, 38, 0.6)',
                border: '1px solid var(--border-glass)',
                borderRadius: 'var(--radius-md)',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.25rem' }}>📤</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    Sent {tx.amount} {tx.symbol}
                  </div>
                  <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    To: {tx.to.substring(0, 8)}...{tx.to.substring(tx.to.length - 6)}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.75rem', color: '#6ee7b7', fontWeight: 600 }}>
                  Confirmed (Block #{tx.blockNumber || 'Mined'})
                </div>
                <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {tx.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
