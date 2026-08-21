import { useState } from 'react';

const INITIAL_NFTS = [
  {
    id: 1042,
    name: 'Apex Vanguard #1042',
    rarity: 'Legendary',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 100%)',
    floorPrice: '0.25 BNB',
    icon: '💎',
  },
  {
    id: 809,
    name: 'Quantum Relic #809',
    rarity: 'Epic',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)',
    floorPrice: '0.12 BNB',
    icon: '🔮',
  },
  {
    id: 341,
    name: 'Cyber Sentinel #341',
    rarity: 'Rare',
    gradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
    floorPrice: '0.08 BNB',
    icon: '⚡',
  },
];

export default function NftGalleryWidget({ isConnected, onTransactionSuccess }) {
  const [nfts, setNfts] = useState(INITIAL_NFTS);
  const [isMinting, setIsMinting] = useState(false);

  const handleMintDemoNft = () => {
    setIsMinting(true);
    const newId = Math.floor(1000 + Math.random() * 9000);
    const colors = [
      'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
      'linear-gradient(135deg, #f97316 0%, #eab308 100%)',
      'linear-gradient(135deg, #06b6d4 0%, #10b981 100%)',
      'linear-gradient(135deg, #6366f1 0%, #d946ef 100%)',
    ];
    const icons = ['🌟', '🛡️', '🪐', '🦄', '🚀', '👑'];
    const rarities = ['Mythic', 'Legendary', 'Epic'];
    const chosenRarity = rarities[Math.floor(Math.random() * rarities.length)];

    setTimeout(() => {
      const newNft = {
        id: newId,
        name: `Apex Artifact #${newId}`,
        rarity: chosenRarity,
        gradient: colors[Math.floor(Math.random() * colors.length)],
        floorPrice: (0.05 + Math.random() * 0.2).toFixed(2) + ' BNB',
        icon: icons[Math.floor(Math.random() * icons.length)],
      };

      setNfts((prev) => [newNft, ...prev]);
      setIsMinting(false);

      if (onTransactionSuccess) {
        onTransactionSuccess({
          hash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          to: `NFT Minter (ERC-721 Contract)`,
          amount: `Minted #${newId} [${chosenRarity}]`,
          symbol: 'NFT',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Confirmed',
          type: 'NFT Mint',
        });
      }
    }, 1200);
  };

  return (
    <div className="simple-card glass-panel nft-clean-card">
      <div className="simple-card-header">
        <div>
          <h3 className="simple-card-title">Digital Collectibles</h3>
          <p className="simple-card-sub">Your tokenized ERC-721 digital asset badges</p>
        </div>

        <button
          type="button"
          className="btn-mint-clean"
          onClick={handleMintDemoNft}
          disabled={isMinting}
        >
          {isMinting ? 'Minting...' : '✨ Mint Demo NFT'}
        </button>
      </div>

      {/* Clean NFT Card Grid */}
      <div className="clean-nft-grid">
        {nfts.map((nft) => (
          <div key={nft.id} className="clean-nft-card">
            <div className="nft-visual-canvas" style={{ background: nft.gradient }}>
              <span className="nft-emoji">{nft.icon}</span>
              <span className="nft-rarity-tag">{nft.rarity}</span>
            </div>
            <div className="nft-detail-row">
              <div>
                <div className="nft-title-txt">{nft.name}</div>
                <div className="nft-id-txt font-mono">#{nft.id}</div>
              </div>
              <div className="nft-price-txt font-mono">{nft.floorPrice}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
