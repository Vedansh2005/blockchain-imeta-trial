# Hardhat Blockchain & MetaMask Integration Documentation

This repository contains a complete local Ethereum development environment set up using **Hardhat**, smart contract deployment via **Hardhat Ignition**, unit testing, and a simple **MetaMask Web3 frontend interface**.

---

## 📁 Repository File Structure

```text
blockchain-imeta-trial/
├── contracts/
│   └── Lock.sol                 # Sample Solidity smart contract
├── ignition/
│   └── modules/
│       └── Lock.js              # Hardhat Ignition deployment module
├── test/
│   └── Lock.js                  # Automated test suite (9 passing tests)
├── artifacts/                   # Compiled contract artifacts & ABIs
├── index.html                   # Web frontend for MetaMask wallet connection
├── abi.json                     # Standalone exported Contract ABI JSON
├── hardhat.config.js            # Hardhat network & compiler settings
├── package.json                 # Node dependencies & project configuration
└── .gitignore                   # Ignored files (node_modules, cache, etc.)
```

---

## 🛠️ Key Components Implemented

### 1. Smart Contract (`contracts/Lock.sol`)
- **Language**: Solidity `^0.8.28`
- **Features**:
  - Time-locked Ether withdrawal mechanism.
  - Stores `unlockTime` (timestamp) and payable `owner` address.
  - Emits `Withdrawal(amount, when)` event on successful withdrawal.

### 2. Hardhat Environment & Testing
- **Hardhat Config**: Configured in [`hardhat.config.js`](file:///c:/Users/vedan/OneDrive/Desktop/blockchain-imeta/blockchain-imeta-trial/hardhat.config.js).
- **Unit Tests**: Full test coverage implemented in [`test/Lock.js`](file:///c:/Users/vedan/OneDrive/Desktop/blockchain-imeta/blockchain-imeta-trial/test/Lock.js) using Chai and `@nomicfoundation/hardhat-toolbox/network-helpers`. All 9 tests passing.
- **Local Network**: Hardhat local JSON-RPC node running on `http://127.0.0.1:8545` (Chain ID `31337`).
- **Deployment Address**: Contract deployed at `0x5FbDB2315678afecb367f032d93F642f64180aa3`.

### 3. Standalone ABI Export (`abi.json`)
- Exported contract ABI JSON stored in [`abi.json`](file:///c:/Users/vedan/OneDrive/Desktop/blockchain-imeta/blockchain-imeta-trial/abi.json) for easy copy-pasting and external integration.

### 4. Simple MetaMask Web Dashboard (`index.html`)
- Built using **HTML5**, **Vanilla CSS**, and **Ethers.js v6**.
- **Features**:
  - **Connect / Disconnect Toggle Button**: Connects to MetaMask using `eth_requestAccounts` and cleanly resets state upon disconnect.
  - **Real-time Wallet Information**:
    - **Connection Status**: Visual dot indicator (`Connected` / `Disconnected`).
    - **Wallet Address**: Truncated address (`0x...`) with full address on hover.
    - **ETH Balance**: Calculated in real-time via `provider.getBalance()`.
    - **Network Name & Chain ID**: Automatically identifies Hardhat Localhost (`31337`), Mainnet (`1`), Sepolia, etc.
  - **MetaMask Event Listeners**:
    - `accountsChanged`: Automatically updates UI when switching accounts in MetaMask or resets when disconnected.
    - `chainChanged`: Automatically updates network info when changing networks.

---

## 🚀 How to Run & Test Locally

### 1. Start Hardhat Local Node
```bash
npx hardhat node
```
*Runs the JSON-RPC local node on `http://127.0.0.1:8545`.*

### 2. Deploy Contract using Hardhat Ignition
```bash
npx hardhat ignition deploy ./ignition/modules/Lock.js --network localhost
```

### 3. Run Unit Tests
```bash
npx hardhat test
```

### 4. Launch Frontend Web App
```bash
npx http-server -p 3000
```
Open **`http://localhost:3000`** in your browser to interact with the MetaMask connection dashboard.

---

## 🦊 Connecting MetaMask to Hardhat Localhost

1. Open MetaMask extension.
2. Add network manually:
   - **Network Name**: Hardhat Localhost
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: `ETH`
3. Import one of Hardhat's test accounts using its private key (printed in your `npx hardhat node` terminal output).
