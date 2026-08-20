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

## 🌐 Multi-Device LAN Connection Architecture

This project supports multi-device local blockchain interactions (Host PC $\leftrightarrow$ Friend's PC) over the same Wi-Fi / Local Area Network (LAN).

### 🏗️ Network Architecture Diagram

```mermaid
flowchart TD
    subgraph HostPC ["💻 Host System (Your PC) - IP: 192.168.x.x"]
        direction TB
        Node["⚙️ Hardhat Node\n(npx hardhat node --hostname 0.0.0.0)\nPort: 8545"]
        WebServer["🌐 HTTP Web Server\n(npx http-server -p 3000)\nPort: 3000"]
        HostMM["🦊 Host MetaMask\nRPC: http://127.0.0.1:8545\nAccount #0 (10,000 ETH)"]
        
        HostMM -- "JSON-RPC (eth_sendTransaction)" --> Node
        WebServer -- "Serves index.html" --> HostMM
    end

    subgraph Router ["📡 Local Wi-Fi Router / Switch (LAN)"]
        LANRouter["Router (Gateway)\nPasses HTTP packets on Port 8545 & 3000"]
    end

    subgraph FriendPC ["💻 Friend's System (Client PC)"]
        direction TB
        FriendMM["🦊 Friend MetaMask\nRPC: http://192.168.x.x:8545\nAccount #1 (10,000 ETH)"]
        FriendBrowser["🌐 Web Browser\nhttp://192.168.x.x:3000"]
    end

    FriendBrowser -- "Fetches Dashboard" --> Router
    Router -- "Routes to Port 3000" --> WebServer
    FriendMM -- "JSON-RPC Requests" --> Router
    Router -- "Routes to Port 8545" --> Node
```

---

## 🔬 How the Connection Works Under the Hood

### 1. Binding to `0.0.0.0` (Wildcard IP Binding)
- Default `npx hardhat node` binds to `127.0.0.1` (loopback only), restricting connections strictly to your own machine.
- Using `--hostname 0.0.0.0` instructs the Node.js process to listen on **all network interfaces** (both loopback `127.0.0.1` and local network IP `192.168.x.x`).

### 2. JSON-RPC over HTTP Protocol
- Ethereum nodes communicate with wallets using the **Ethereum JSON-RPC API**.
- When your friend sends ETH or queries a balance in MetaMask, MetaMask constructs a JSON request:
  ```json
  {
    "jsonrpc": "2.0",
    "method": "eth_sendRawTransaction",
    "params": ["0x...signed_raw_tx_hex..."],
    "id": 1
  }
  ```
- This request is sent over HTTP to `http://<HOST_IP>:8545`. Your Hardhat node receives the signed payload, validates the cryptographic signature, executes the transaction in its local EVM memory, and mines a new block (`Block #N`).

### 3. Single Source of Truth (Shared EVM State)
- The Hardhat node running on the Host PC is the **single source of truth** for the entire network state.
- Both you (Host) and your friend (Client) read balances and submit transactions to the **same in-memory blockchain**.
- When you send ETH to your friend's address, the transaction is immediately processed by the Host node, updating both account balances in real time across both computers.

### 4. Cryptographic Key Management (Pre-funded Accounts)
- Hardhat generates 20 deterministic test accounts during initialization, each funded with **10,000 ETH** on Chain ID `31337`.
- **Account (0)**: Private Key assigned to Host's MetaMask.
- **Account (1)**: Private Key assigned to Friend's MetaMask.
- Because both systems share the same Hardhat node, importing Account #1's private key grants your friend full control over Account #1's 10,000 ETH.

---

## 🛠️ Step-by-Step Multi-Device Setup Guide

### 📋 Phase 1: Host System Configuration (Your PC)

1. **Find your Local IP Address**:
   ```cmd
   ipconfig
   ```
   *Look for `IPv4 Address` under your active Wi-Fi / Ethernet adapter (e.g., `192.168.0.17`).*

2. **Start Hardhat Node for Network Access**:
   ```powershell
   npx hardhat node --hostname 0.0.0.0
   ```

3. **Deploy Smart Contract**:
   ```powershell
   npx hardhat ignition deploy ./ignition/modules/Lock.js --network localhost
   ```

4. **Allow Windows Firewall Access**:
   ```powershell
   New-NetFirewallRule -DisplayName "Hardhat RPC" -Direction Inbound -LocalPort 8545 -Protocol TCP -Action Allow
   New-NetFirewallRule -DisplayName "Web Server" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
   ```

5. **Start HTTP Web Server**:
   ```powershell
   npx http-server -p 3000
   ```

6. **Host MetaMask Setup**:
   - Network Name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337` | Symbol: `ETH`
   - Import **Private Key (0)** $\rightarrow$ Balance: `10,000 ETH`.

---

### 📋 Phase 2: Client System Configuration (Friend's PC)

1. **Add Custom Network in MetaMask**:
   - Network Name: `Hardhat Host Node`
   - RPC URL: `http://<HOST_IP>:8545` *(e.g., `http://192.168.0.17:8545`)*
   - Chain ID: `31337` | Symbol: `ETH`

2. **Import Pre-funded Account**:
   - Open MetaMask $\rightarrow$ Profile Icon $\rightarrow$ **Import Account**.
   - Paste **Private Key (1)** from Host terminal output $\rightarrow$ Balance: `10,000 ETH`.

3. **Access Web Dashboard**:
   - Open `http://<HOST_IP>:3000` in browser and click **Connect Wallet**.

---

## 🚨 Troubleshooting Common Connection Issues

| Issue / Symptom | Root Cause | Solution |
| :--- | :--- | :--- |
| **"Could not fetch chain ID"** in MetaMask | Missing `http://` prefix or using `0.0.0.0` as RPC target | Use `http://<HOST_IP>:8545` (e.g. `http://192.168.0.17:8545`) |
| **Connection Timeout from Friend's PC** | Windows Firewall blocking Port 8545 | Run Firewall rule command in Host PowerShell (Admin) |
| **Transaction Fails / Stuck Pending** | Nonce mismatch after node restart | In MetaMask: **Settings $\rightarrow$ Advanced $\rightarrow$ Clear activity tab data** |
| **0 ETH / Asset Not Showing in Send Screen** | MetaMask active network set to Mainnet / All networks | Switch MetaMask active network to **Hardhat Local** at top-left before clicking Send, or click **ETH** token directly on main screen |
