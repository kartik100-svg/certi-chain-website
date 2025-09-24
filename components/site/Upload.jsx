import { useState } from "react";
import { uploadCertificate } from "../api";
import { connectWallet, getContract } from "../ethereum";
import contractAbi from "../abi.json"; // Solidity contract ABI

const CONTRACT_ADDRESS = "0xYourContractAddress"; // Change with deployed address

export default function Upload() {
  const [fileHash, setFileHash] = useState("");
  const [userAddress, setUserAddress] = useState("");

  const handleWalletConnect = async () => {
    const address = await connectWallet();
    setUserAddress(address);
  };

  const handleUpload = async () => {
    if (!userAddress) return alert("Connect wallet first!");
    if (!fileHash) return alert("Enter IPFS hash!");

    // 1️⃣ Send hash to backend
    const res = await uploadCertificate(userAddress, fileHash);
    console.log("Backend response:", res);

    // 2️⃣ Store hash on blockchain
    const contract = getContract(CONTRACT_ADDRESS, contractAbi);
    const tx = await contract.uploadImage(fileHash);
    await tx.wait();

    alert("✅ IPFS hash stored on blockchain!");
  };

  return (
    <div className="p-4">
      <button onClick={handleWalletConnect} className="btn bg-blue-500 text-white p-2 rounded">
        Connect Wallet
      </button>
      <input
        type="text"
        placeholder="Enter IPFS hash"
        value={fileHash}
        onChange={(e) => setFileHash(e.target.value)}
        className="border p-2 m-2"
      />
      <button onClick={handleUpload} className="btn bg-green-500 text-white p-2 rounded">
        Upload & Store
      </button>
    </div>
  );
}
