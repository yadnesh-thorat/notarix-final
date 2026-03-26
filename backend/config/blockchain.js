const { ethers } = require("ethers");
require("dotenv").config();

const abi = [
  {
    "inputs":[
      {"internalType":"string","name":"docId","type":"string"},
      {"internalType":"string","name":"hash","type":"string"}
    ],
    "name":"addDocument",
    "outputs":[],
    "stateMutability":"nonpayable",
    "type":"function"
  },
  {
    "inputs":[
      {"internalType":"string","name":"docId","type":"string"},
      {"internalType":"string","name":"hash","type":"string"}
    ],
    "name":"verifyDocument",
    "outputs":[{"internalType":"bool","name":"","type":"bool"}],
    "stateMutability":"view",
    "type":"function"
  }
];

// ✅ SAFE GUARD: if blockchain not available, do not crash backend
let contract = null;

try {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);
  console.log("✅ Blockchain connected");
} catch (err) {
  console.error("⚠️ Blockchain not connected. Running in API-only mode. Error Details:", err.message);
}

module.exports = contract;
