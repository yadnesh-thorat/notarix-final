const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

function setup() {
    const envPath = path.join(__dirname, ".env");
    let envContent = fs.readFileSync(envPath, "utf8");

    // 1. Generate a fresh wallet
    const wallet = ethers.Wallet.createRandom();

    console.log("-----------------------------------------");
    console.log("🌐 NEW PUBLIC BLOCKCHAIN IDENTITY SYSTEM");
    console.log("-----------------------------------------");
    console.log("Server Address: " + wallet.address);
    console.log("Secret Key: [HIDDEN FOR SECURITY]");
    console.log("-----------------------------------------");

    // 2. Update .env
    // Replace the placeholder or existing PRIVATE_KEY
    if (envContent.includes("PRIVATE_KEY=")) {
        envContent = envContent.replace(/PRIVATE_KEY=.*/, `PRIVATE_KEY=${wallet.privateKey}`);
    } else {
        envContent += `\nPRIVATE_KEY=${wallet.privateKey}`;
    }

    // Set a stable Public RPC and Contract
    envContent = envContent.replace(/RPC_URL=.*/, `RPC_URL=https://rpc-amoy.polygon.technology`);
    envContent = envContent.replace(/CONTRACT_ADDRESS=.*/, `CONTRACT_ADDRESS=0xd9145CCE52D386f254917e481eB44e9943F39138`);

    fs.writeFileSync(envPath, envContent);

    console.log("✅ Identity generated and saved to .env");
    console.log("👉 NEXT STEP: Copy this Address: " + wallet.address);
    console.log("👉 GO TO: https://faucet.polygon.technology/ and paste it to get free power.");
}

setup();
