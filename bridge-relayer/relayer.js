const { ethers } = require("ethers");

/* ================= CONFIG ================= */

// RPC URLs
const SEPOLIA_RPC = "https://ethereum-sepolia.publicnode.com";
const AMOY_RPC    = "https://rpc-amoy.polygon.technology";

// Contract addresses (YOUR DEPLOYMENTS)
const GATEWAY_SEPOLIA_ADDRESS = "0x06f5e1E4bcc844A1490d61764511f45d74276C8A";
const GATEWAY_AMOY_ADDRESS   = "0x17C6988D229eF725c4FAfBb67E82897c688630E8";

// Private keys from ENV
const RELAYER_KEY = process.env.RELAYER_PRIVATE_KEY;
const OWNER_KEY   = process.env.OWNER_PRIVATE_KEY;

if (!RELAYER_KEY || !OWNER_KEY) {
  throw new Error("❌ Missing RELAYER_PRIVATE_KEY or OWNER_PRIVATE_KEY");
}

/* ================= ABIs ================= */

const GATEWAY_SEPOLIA_ABI = [
  "event Locked(address indexed sender, address indexed receiver, uint256 amount, uint256 nonce, uint256 timestamp)",
  "function unlockTokens(uint256 amount, address receiver, uint256 burnNonce) external"
];

const GATEWAY_AMOY_ABI = [
  "function mintWrapped(address receiver, uint256 amount, uint256 nonce) external",
  "event Burned(address indexed sender, address indexed receiver, uint256 amount, uint256 nonce, uint256 timestamp)"
];

/* ============== RELAYER LOGIC ============== */

async function main() {
  console.log("🚀 Starting cross-chain relayer...");

  /* ---------- Providers ---------- */
  const sepoliaProvider = new ethers.JsonRpcProvider(SEPOLIA_RPC);
  const amoyProvider    = new ethers.JsonRpcProvider(AMOY_RPC);

  /* ---------- Wallets ---------- */

  // Owner → unlockTokens on Sepolia
  const ownerWallet = new ethers.Wallet(
    OWNER_KEY,
    sepoliaProvider
  );

  // Relayer → mintWrapped on Amoy
  const relayerWallet = new ethers.Wallet(
    RELAYER_KEY,
    amoyProvider
  );

  console.log("Owner wallet  :", ownerWallet.address);
  console.log("Relayer wallet:", relayerWallet.address);

  /* ---------- Contracts ---------- */

  // Read-only Sepolia gateway (for parsing events)
  const sepoliaGateway = new ethers.Contract(
    GATEWAY_SEPOLIA_ADDRESS,
    GATEWAY_SEPOLIA_ABI,
    sepoliaProvider
  );

  // Sepolia gateway WITH SIGNER (owner → unlock)
  const sepoliaGatewayWithSigner = new ethers.Contract(
    GATEWAY_SEPOLIA_ADDRESS,
    GATEWAY_SEPOLIA_ABI,
    ownerWallet
  );

  // Amoy gateway WITH SIGNER (relayer → mint)
  const amoyGateway = new ethers.Contract(
    GATEWAY_AMOY_ADDRESS,
    GATEWAY_AMOY_ABI,
    relayerWallet
  );

  /* ========== SEPOLIA → AMOY (LOCK → MINT) ========== */

  console.log("👂 Listening for Locked events on Sepolia...");

  let lastProcessedBlock = await sepoliaProvider.getBlockNumber();
  console.log("📡 Starting from block", lastProcessedBlock);

  setInterval(async () => {
    try {
      const latestBlock = await sepoliaProvider.getBlockNumber();
      if (latestBlock <= lastProcessedBlock) return;

      const logs = await sepoliaProvider.getLogs({
        address: GATEWAY_SEPOLIA_ADDRESS,
        fromBlock: lastProcessedBlock + 1,
        toBlock: latestBlock,
        topics: [
          ethers.id("Locked(address,address,uint256,uint256,uint256)")
        ]
      });

      for (const log of logs) {
        const parsed = sepoliaGateway.interface.parseLog(log);
        const { sender, receiver, amount, nonce } = parsed.args;

        console.log("\n🔒 Locked detected");
        console.log("Sender  :", sender);
        console.log("Receiver:", receiver);
        console.log("Amount  :", amount.toString());
        console.log("Nonce   :", nonce.toString());

        try {
          const tx = await amoyGateway.mintWrapped(receiver, amount, nonce);
          await tx.wait();
          console.log("✅ Minted on Amoy:", tx.hash);
        } catch (err) {
          console.error("❌ Mint failed:", err.reason || err.message);
        }
      }

      lastProcessedBlock = latestBlock;
    } catch (err) {
      console.error("Sepolia polling error:", err.message);
    }
  }, 10_000);

  /* ========== AMOY → SEPOLIA (BURN → UNLOCK) ========== */

  let lastAmoyBlock = await amoyProvider.getBlockNumber();

  setInterval(async () => {
    try {
      const latestBlock = await amoyProvider.getBlockNumber();
      if (latestBlock <= lastAmoyBlock) return;

      const logs = await amoyProvider.getLogs({
        address: GATEWAY_AMOY_ADDRESS,
        fromBlock: lastAmoyBlock + 1,
        toBlock: latestBlock,
        topics: [
          ethers.id("Burned(address,address,uint256,uint256,uint256)")
        ]
      });

      for (const log of logs) {
        const parsed = amoyGateway.interface.parseLog(log);
        const { receiver, amount, nonce } = parsed.args;

        console.log("\n🔥 Burn detected");
        console.log("→ Unlocking on Sepolia");

        const tx = await sepoliaGatewayWithSigner.unlockTokens(
          amount,
          receiver,
          nonce
        );

        await tx.wait();
        console.log("🔓 Unlock successful:", tx.hash);
      }

      lastAmoyBlock = latestBlock;
    } catch (err) {
      console.error("Amoy polling error:", err.message);
    }
  }, 10_000);
}

main().catch(console.error);
