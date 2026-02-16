# Cross-Chain ERC20 Bridge (Sepolia ↔ Amoy)

This project demonstrates a working cross-chain ERC20 token bridge using a
lock–mint and burn–unlock mechanism between Ethereum Sepolia and Polygon Amoy.

---

## Prerequisites

- Node.js (v18+ recommended)
- MetaMask wallet
- Access to Sepolia ETH and Amoy POL (testnet gas)
- Three wallets:
  - Owner (admin)
  - Relayer
  - User

---

## Folder Structure

```

CrossChain-ERC20-Bridge/
├── contracts/
│   ├── MyToken.sol
│   ├── GatewaySepolia.sol
│   ├── WrappedBRG.sol
│   └── GatewayAmoy.sol
├── bridge-relayer/
│   └── relayer.js
├── bridge-ui/
│   └── src/App.js
└── README.md

````

---

## Step 1: Deploy Smart Contracts

### On Sepolia (Owner wallet)
1. Deploy `MyToken.sol` with any initial amount you wish (1000000000000000000000000)
2. Deploy `GatewaySepolia.sol` with constructor argument:
   - `MyToken` address

### On Amoy (Owner wallet)
3. Deploy `WrappedBRG.sol`
4. Deploy `GatewayAmoy.sol` with constructor argument:
   - `WrappedBRG` address

---

## Step 2: Post-Deployment Setup (Amoy)

From the **Owner wallet**:

1. Transfer ownership of `WrappedBRG` to `GatewayAmoy`:
   ```solidity
   transferOwnership(GatewayAmoy_address)
````

2. Set the relayer address in `GatewayAmoy`:

   ```solidity
   setRelayer(RELAYER_WALLET_ADDRESS)
   ```

3. On Sepolia, transfer BRG tokens from the Owner to the User:
   ```solidity
   transfer(USER_WALLET_ADDRESS, AMOUNT_IN_WEI)
   ```

---

## Step 3: Update Addresses

Update deployed contract addresses in:

* `relayer/relayer.js`
* `frontend/src/App.js`

Make sure all addresses match the **latest deployment**.

---

## Step 4: Setup Relayer

### Install dependencies

```bash
cd bridge-relayer
npm install ethers
```

### Set environment variables

```bash
export RELAYER_PRIVATE_KEY=0xYOUR_RELAYER_PRIVATE_KEY
export OWNER_PRIVATE_KEY=0xYOUR_OWNER_PRIVATE_KEY
```

### Run relayer

```bash
node relayer.js
```

You should see:

```
🚀 Starting cross-chain relayer...
👂 Listening for Locked events on Sepolia...
```

---

## Step 5: Setup Frontend (User)

```bash
cd frontend
npm install
npm start
```

The app will open in the browser.

---

## Step 6: Using the Bridge (Demo Flow)

### User actions (via website):

1. Connect wallet on **Sepolia**
2. Ensure user has BRG tokens
3. Click **Approve & Lock**
4. Relayer detects lock and mints wBRG on Amoy

### Reverse flow:

1. Switch wallet to **Amoy**
2. Click **Burn wBRG**
3. Owner unlocks tokens on Sepolia (automated or manual)

---

## Notes

* Native gas tokens (ETH / POL) are **not bridged**
* The bridge demonstrates standard ERC20 cross-chain architecture
* Replay protection is implemented using nonces
* Roles are separated into Owner, Relayer, and User

```
