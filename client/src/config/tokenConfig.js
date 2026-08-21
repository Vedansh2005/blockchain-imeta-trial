/**
 * Token & Smart Contract Configuration for ApexVedansh (APXVD) & Supported Networks
 */

export const APXVD_CONFIG = {
  name: 'Apex Vedansh',
  symbol: 'APXVD',
  decimals: 18,
  addresses: {
    '97': '0x79Aa71ce7fcAeE8c09192849dcEB68Da3a627b69', // BSC Testnet
    '31337': '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512', // Hardhat Localhost
    '56': '0x79Aa71ce7fcAeE8c09192849dcEB68Da3a627b69', // BSC Mainnet
  },
  abi: [
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function decimals() view returns (uint8)',
    'function totalSupply() view returns (uint256)',
    'function balanceOf(address account) view returns (uint256)',
    'function transfer(address recipient, uint256 amount) returns (bool)',
    'function allowance(address owner, address spender) view returns (uint256)',
    'function approve(address spender, uint256 amount) returns (bool)',
    'function transferFrom(address sender, address recipient, uint256 amount) returns (bool)',
    'function burn(uint256 amount)',
    'function mint(address to, uint256 amount)',
    'event Transfer(address indexed from, address indexed to, uint256 value)',
    'event Approval(address indexed owner, address indexed spender, uint256 value)'
  ]
};

export const NETWORK_EXPLORERS = {
  '97': {
    name: 'BscScan Testnet',
    tx: (hash) => `https://testnet.bscscan.com/tx/${hash}`,
    address: (addr) => `https://testnet.bscscan.com/address/${addr}`,
    token: (addr) => `https://testnet.bscscan.com/token/${addr}`,
  },
  '56': {
    name: 'BscScan',
    tx: (hash) => `https://bscscan.com/tx/${hash}`,
    address: (addr) => `https://bscscan.com/address/${addr}`,
    token: (addr) => `https://bscscan.com/token/${addr}`,
  },
  '1': {
    name: 'Etherscan',
    tx: (hash) => `https://etherscan.io/tx/${hash}`,
    address: (addr) => `https://etherscan.io/address/${addr}`,
    token: (addr) => `https://etherscan.io/token/${addr}`,
  },
  '11155111': {
    name: 'Sepolia Etherscan',
    tx: (hash) => `https://sepolia.etherscan.io/tx/${hash}`,
    address: (addr) => `https://sepolia.etherscan.io/address/${addr}`,
    token: (addr) => `https://sepolia.etherscan.io/token/${addr}`,
  },
  '31337': {
    name: 'Localhost Node',
    tx: (hash) => `#tx-${hash}`,
    address: (addr) => `#addr-${addr}`,
    token: (addr) => `#token-${addr}`,
  },
};

/**
 * Get APXVD contract address for given chainId with fallback
 */
export function getApxvdAddress(chainId) {
  const chainIdStr = chainId?.toString() || '97';
  return APXVD_CONFIG.addresses[chainIdStr] || APXVD_CONFIG.addresses['97'];
}

/**
 * Get block explorer link for transaction hash
 */
export function getExplorerTxLink(chainId, hash) {
  const chainIdStr = chainId?.toString() || '97';
  const explorer = NETWORK_EXPLORERS[chainIdStr] || NETWORK_EXPLORERS['97'];
  return explorer.tx(hash);
}
