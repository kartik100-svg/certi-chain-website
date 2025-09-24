import { create } from "ipfs-http-client";

const client = create("https://ipfs.infura.io:5001/api/v0");

export async function uploadToIPFS(file) {
  try {
    const added = await client.add(file);
    return added.path; // returns IPFS hash
  } catch (err) {
    console.error("IPFS upload failed:", err);
    return null;
  }
}
