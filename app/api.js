import axios from "axios";

const API_BASE = "http://localhost:5000/api"; // backend URL

export const uploadCertificate = async (userAddress, ipfsHash) => {
  const response = await axios.post(`${API_BASE}/certificates/upload`, {
    userAddress,
    ipfsHash,
  });
  return response.data;
};

export const verifyCertificate = async (userAddress, ipfsHash) => {
  const response = await axios.post(`${API_BASE}/verification/verify`, {
    userAddress,
    ipfsHash,
  });
  return response.data;
};
