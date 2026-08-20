# Blockchain Hardhat & MetaMask Trial Project

This project demonstrates a full local Ethereum development workflow using **Hardhat**, smart contract deployment via **Hardhat Ignition**, unit testing, and a simple **MetaMask Web3 frontend interface**.

---

## 📄 Documentation

For full details on implementation, architecture, and commands, refer to:
👉 **[PROJECT_DOCUMENTATION.md](file:///c:/Users/vedan/OneDrive/Desktop/blockchain-imeta/blockchain-imeta-trial/PROJECT_DOCUMENTATION.md)**

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Tests
```bash
npx hardhat test
```

### 3. Start Local Node
```bash
npx hardhat node
```

### 4. Deploy Contract
```bash
npx hardhat ignition deploy ./ignition/modules/Lock.js --network localhost
```

### 5. Launch Web Dashboard
```bash
npx http-server -p 3000
```
Open **`http://localhost:3000`** in your browser.
