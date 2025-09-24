"use client"

import { useState } from "react"
import Header from "@/components/site/header"
import { ThemeProvider } from "@/components/site/theme-context"
import FileUpload, { FileList } from "@/components/site/file-upload"
import ProgressSteps from "@/components/site/progress-steps"

import { uploadCertificate, verifyCertificate } from "../api"
import { connectWallet, getContract } from "../ethereum"
import { uploadToIPFS } from "../ipfs"
import contractAbi from "../abi.json" // Your Solidity contract ABI
const CONTRACT_ADDRESS = "0xYourContractAddress" // Replace with your deployed contract address

export default function VerificationPage() {
  const [aadhaar, setAadhaar] = useState("")
  const [files, setFiles] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [active, setActive] = useState(-1)
  const [completed, setCompleted] = useState(0)
  const [result, setResult] = useState(null)
  const [userAddress, setUserAddress] = useState("")

  async function handleWalletConnect() {
    const address = await connectWallet()
    setUserAddress(address)
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!files.length) return alert("Please upload a certificate file!")
    if (!userAddress) return alert("Connect your wallet first!")

    setSubmitting(true)
    setActive(0)
    setCompleted(0)
    setResult(null)

    try {
      // 1️⃣ Upload file to IPFS
      const file = files[0]
      const ipfsHash = await uploadToIPFS(file)
      setActive(1)
      setCompleted(1)

      // 2️⃣ Send IPFS hash + userAddress to backend
      const backendRes = await uploadCertificate(userAddress, ipfsHash)
      setActive(2)
      setCompleted(2)

      // 3️⃣ Store hash on blockchain
      const contract = getContract(CONTRACT_ADDRESS, contractAbi)
      const tx = await contract.uploadImage(ipfsHash)
      await tx.wait()
      setActive(3)
      setCompleted(3)

      // 4️⃣ Verify certificate via backend
      const verifyRes = await verifyCertificate(userAddress, ipfsHash)

      setResult({
        ok: verifyRes.verified,
        data: verifyRes.verified
          ? {
              studentName: verifyRes.studentName || "Unknown",
              course: verifyRes.course || "Unknown",
              university: verifyRes.university || "Unknown",
              graduationYear: verifyRes.graduationYear || "Unknown",
              hash: ipfsHash,
            }
          : null,
      })
    } catch (err) {
      console.error(err)
      alert("❌ Error verifying certificate: " + err.message)
    } finally {
      setSubmitting(false)
      setActive(-1)
    }
  }

  return (
    <ThemeProvider>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <section className="rounded-2xl bg-accent text-accent-foreground p-6 text-center mb-6">
          <h1 className="text-2xl font-bold">🔍 Verification Portal</h1>
          <p>Employer & Public Access — instantly verify credentials</p>
        </section>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">📋 Certificate Verification</h2>

          <button
            onClick={handleWalletConnect}
            className="mb-4 w-full rounded-lg bg-blue-500 text-white px-4 py-2 font-semibold"
          >
            {userAddress ? "Wallet Connected: " + userAddress.slice(0, 6) + "..." : "Connect Wallet"}
          </button>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Student's Aadhaar Number</label>
              <input
                inputMode="numeric"
                pattern="[0-9]{12}"
                maxLength={12}
                placeholder="Enter 12-digit Aadhaar number"
                className="w-full rounded-lg border-2 border-input bg-background px-4 py-2"
                value={aadhaar}
                onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Upload Certificate</label>
              <FileUpload
                id="verify-upload"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple={false}
                onFiles={(fs) => setFiles(fs.slice(0, 1))}
              />
              <FileList files={files} />
            </div>

            {submitting && <ProgressSteps total={4} active={active} completed={completed} />}

            <button
              type="submit"
              disabled={submitting || !files.length || !userAddress || aadhaar.length !== 12}
              className="w-full rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
            >
              {submitting ? "Verifying..." : "Verify Certificate"}
            </button>
          </form>

          {result && (
            <div className="mt-6">
              {result.ok ? (
                <div className="rounded-lg border-l-4 border-primary bg-accent/50 p-4">
                  <div className="font-semibold text-primary mb-2">✅ Certificate Verified Successfully</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <strong>Student Name:</strong> {result.data.studentName}
                      <br />
                      <strong>Course:</strong> {result.data.course}
                    </div>
                    <div>
                      <strong>University:</strong> {result.data.university}
                      <br />
                      <strong>Year:</strong> {result.data.graduationYear}
                    </div>
                  </div>
                  <div className="mt-2 text-sm">
                    ⛓️ Blockchain Verified — Hash: <span className="font-mono">{result.data.hash}</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border-l-4 border-destructive bg-muted p-4">
                  <div className="font-semibold mb-2">❌ Certificate Not Found</div>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    <li>Not issued by a registered institution</li>
                    <li>Document may be tampered</li>
                    <li>Certificate not digitized yet</li>
                    <li>Aadhaar number mismatch</li>
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </ThemeProvider>
  )
}
