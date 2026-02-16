# 🌉 Cross-Chain ERC20 Bridge

### Sepolia → Amoy (Lock & Mint Architecture)

This project implements a working **cross-chain ERC20 token bridge** between:

* 🔵 **Ethereum Sepolia (Source Chain)**
* 🟣 **Polygon Amoy (Destination Chain)**

It uses a **Lock → Event → Relayer → Mint** mechanism with strict role separation.

---

# 📂 Project Structure

```
cross-chain-bridge/
│
├── smart-contract/
│   ├── MyToken.sol
│   ├── GatewaySepolia.sol
│   ├── WrappedBRG.sol
│   └── GatewayAmoy.sol
│
├── bridge-relayer/
│   ├── relayer.js
│   ├── package.json
│   └── bridge-addresses.txt
│
├── bridge-ui/
│   ├── package.json
│   └── src/
│       └── App.js
│
└── README.md
```

---

# 👥 Wallet Role Separation (MANDATORY)

You must use **three different MetaMask accounts**.

| Role       | Network Usage  | Purpose                            |
| ---------- | -------------- | ---------------------------------- |
| 👑 Owner   | Sepolia + Amoy | Deploy contracts, configure bridge |
| 🔁 Relayer | Sepolia + Amoy | Listens & triggers mint            |
| 👤 User    | Sepolia + Amoy | Locks & receives tokens            |

⚠ Owner ≠ Relayer
⚠ Relayer ≠ User
⚠ All three must be separate addresses

---

# 🌐 Networks Configuration (MetaMask)

## Add Sepolia

* Network Name: Sepolia
* RPC: [https://sepolia.infura.io/v3/YOUR_KEY](https://sepolia.infura.io/v3/YOUR_KEY)
* Chain ID: 11155111
* Currency: ETH

## Add Amoy

* Network Name: Polygon Amoy
* RPC: [https://rpc-amoy.polygon.technology](https://rpc-amoy.polygon.technology)
* Chain ID: 80002
* Currency: POL

Get test tokens from faucets:

* Sepolia ETH Faucet
* Amoy POL Faucet

---

# 🧠 Bridge Architecture

```
User (Sepolia)
   ↓ lockTokens()
GatewaySepolia
   ↓ emits Locked event
Relayer (Node.js script)
   ↓ calls mint()
GatewayAmoy
   ↓
WrappedBRG minted to User
```

---

# 🚀 STEP 1 — Deploy Smart Contracts (Using Remix)

Open: [https://remix.ethereum.org](https://remix.ethereum.org)

---

## 🔵 A. Deploy on Sepolia (Owner Wallet)

Switch MetaMask to **Owner Account**
Switch network to **Sepolia**

### 1️⃣ Deploy MyToken.sol

Constructor:

```
initialSupply = 1000000000000000000000000
```

Copy deployed address.

---

### 2️⃣ Deploy GatewaySepolia.sol

Constructor argument:

```
MyToken_address
```

Copy deployed address.

---

## 🟣 B. Deploy on Amoy (Owner Wallet)

Switch MetaMask network to **Amoy**

---

### 3️⃣ Deploy WrappedBRG.sol

No constructor arguments.

Copy deployed address.

---

### 4️⃣ Deploy GatewayAmoy.sol

Constructor argument:

```
WrappedBRG_address
```

Copy deployed address.

---

# ⚙ STEP 2 — Post Deployment Configuration

## On Amoy (Owner Wallet)

### 1️⃣ Transfer ownership of WrappedBRG to GatewayAmoy

Call:

```solidity
transferOwnership(GatewayAmoy_address)
```

---

### 2️⃣ Set relayer address in GatewayAmoy

```solidity
setRelayer(RELAYER_WALLET_ADDRESS)
```

---

## On Sepolia (Owner Wallet)

### 3️⃣ Transfer tokens to User

```solidity
transfer(USER_WALLET_ADDRESS, AMOUNT)
```

Now user has bridgeable tokens.

---

# 🔁 STEP 3 — Configure Relayer

Go to:

```
cd bridge-relayer
```

Install dependencies:

```bash
npm install
```

---

## Set Environment Variables

```bash
export RELAYER_PRIVATE_KEY=0xYOUR_RELAYER_PRIVATE_KEY
export SEPOLIA_RPC_URL=YOUR_RPC
export AMOY_RPC_URL=YOUR_RPC
```

---

## Update Contract Addresses

Inside:

```
bridge-relayer/relayer.js
```

Replace:

* GatewaySepolia address
* GatewayAmoy address
* WrappedBRG address

---

## Start Relayer

```bash
node relayer.js
```

Expected Output:

```
🚀 Starting cross-chain relayer...
👂 Listening for Locked events on Sepolia...
```

Keep this terminal running.

---

# 🖥 STEP 4 — Setup Frontend

Go to:

```
cd bridge-ui
```

Install dependencies:

```bash
npm install
```

---

## Update Contract Addresses

Open:

```
bridge-ui/src/App.js
```

Update:

* MyToken address
* GatewaySepolia address
* WrappedBRG address
* GatewayAmoy address

---

## Start UI

```bash
npm start
```

App runs at:

```
http://localhost:3000
```

---

# 🎯 STEP 5 — Bridge Demo Flow

---

## 🟢 User Locks Token (Sepolia)

1. Connect User wallet
2. Ensure network = Sepolia
3. Click Approve
4. Click Lock

Tokens move to GatewaySepolia.

Event emitted.

---

## 🔵 Relayer Detects Event

Relayer terminal logs event.

Relayer calls mint() on Amoy.

---

## 🟣 Wrapped Token Minted

Switch User to Amoy.

User receives WrappedBRG tokens.

Bridge successful 🎉

---

# 🔐 Security Design

### ✔ Lock-and-Mint Model

Prevents token duplication.

### ✔ Restricted Mint

Only Relayer can mint on Amoy.

### ✔ Ownership Transfer

GatewayAmoy controls WrappedBRG minting.

### ✔ Role Isolation

Minimizes attack surface.

---

# ⚠ Important Notes

* Native ETH/POL are NOT bridged
* Relayer is centralized (demo purpose)
* Gas fees required on both chains
* Addresses must match exactly

---

# 🧪 Full Test Checklist

* [ ] Contracts deployed on Sepolia
* [ ] Contracts deployed on Amoy
* [ ] Ownership transferred
* [ ] Relayer address set
* [ ] User received MyToken
* [ ] Relayer running
* [ ] UI connected
* [ ] Lock event emitted
* [ ] WrappedBRG minted

---

# 📌 Common Errors

| Problem            | Solution                  |
| ------------------ | ------------------------- |
| Mint fails         | Check relayer address set |
| Lock fails         | Check approval            |
| No event           | Check correct network     |
| Mint not happening | Relayer not running       |

---

# 🏁 Future Improvements

* Two-way bridge automation
* Signature-based validation
* Decentralized relayer
* Merkle proof verification
* On-chain light client

---

# 🎓 Educational Purpose

This project demonstrates:

* Cross-chain architecture
* Event-based relaying
* ERC20 lock & mint pattern
* Ownership management
* Testnet deployment

---
