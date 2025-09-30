// Your corrected verification page.jsx
"use client";

import { useState } from "react";
import Header from "@/components/site/header";
import { ThemeProvider } from "@/components/site/theme-context";
import FileUpload, { FileList } from "@/components/site/file-upload";
import ProgressSteps from "@/components/site/progress-steps";

const BACKEND_VERIFY_URL = "http://localhost:8001/api/certificates/verify";
const BACKEND_UPLOAD_URL = "http://localhost:8001/api/certificates/verify";
// In your verification page.jsx, change this:


export default function VerificationPage() {
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [active, setActive] = useState(-1);
  const [completed, setCompleted] = useState(0);
  const [result, setResult] = useState(null);
  const [documentHash, setDocumentHash] = useState("");

  async function verifyByUpload(e) {
    e.preventDefault();
    if (!files.length) return alert("Please upload a certificate file!");
    
    setSubmitting(true);
    setActive(0);
    setCompleted(0);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('certificate', files[0]);

      const response = await fetch(BACKEND_UPLOAD_URL, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      console.log("Full backend response:", JSON.stringify(data, null, 2));
      
      setCompleted(1);
      setActive(1);

      if (data.success && data.data?.hash) {
        const documentHashToVerify = data.data.hash;
      
        const verifyResponse = await fetch(`${BACKEND_VERIFY_URL}/${documentHashToVerify}`);
        const verifyData = await verifyResponse.json();
      
        if (verifyData.success && verifyData.data) {
          setResult({
            exists: verifyData.data.exists,
            isValid: verifyData.data.isValid,
            status: verifyData.data.status,
            documentHash: documentHashToVerify,
            note: data.alreadyExists
              ? "Certificate already exists on blockchain"
              : "Certificate uploaded and verified",
          });
        } else {
          setResult({
            exists: false,
            isValid: false,
            status: "NOT_FOUND",
            documentHash: documentHashToVerify,
            error: "Certificate not found on blockchain",
          });
        }
      }
      
      
      setCompleted(2);
    } catch (err) {
      console.error("Verification error:", err);
      setResult({ exists: false, isValid: false, error: err.message });
    } finally {
      setSubmitting(false);
      setActive(-1);
    }
  }

  async function verifyByHash(e) {
    e.preventDefault();
    if (!documentHash.trim()) return alert("Please enter a document hash!");
    
    setSubmitting(true);
    setResult(null);

    try {
      console.log("Verifying hash:", documentHash.trim());
      const response = await fetch(`${BACKEND_VERIFY_URL}/${documentHash.trim()}`);
      const data = await response.json();
      
      console.log("Verification response:", data);
      
      if (data.success) {
        setResult({
          exists: data.data?.exists || false,
          isValid: data.data?.isValid || false,
          status: data.data?.status || "NOT_FOUND",
          documentHash: documentHash.trim()
        });
      } else {
        setResult({ 
          exists: false, 
          isValid: false, 
          error: data.error || "Verification failed",
          documentHash: documentHash.trim()
        });
      }
    } catch (err) {
      console.error("Verification error:", err);
      setResult({ 
        exists: false, 
        isValid: false, 
        error: err.message,
        documentHash: documentHash.trim()
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ThemeProvider>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <section className="rounded-2xl bg-accent text-accent-foreground p-6 text-center mb-6">
          <h1 className="text-2xl font-bold">Verification Portal</h1>
          <p>Upload certificates and verify authenticity</p>
        </section>

        <div className="rounded-2xl border border-border bg-card p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Method 1: Upload & Verify</h2>
          <form onSubmit={verifyByUpload} className="space-y-4">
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
            {submitting && <ProgressSteps total={2} active={active} completed={completed} />}
            <button
              type="submit"
              disabled={submitting || !files.length}
              className="w-full rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-50"
            >
              {submitting ? "Processing..." : "Upload & Verify"}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Method 2: Verify by Document Hash</h2>
          <form onSubmit={verifyByHash} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">Document Hash</label>
              <input
                placeholder="Enter document hash (0x...)"
                className="w-full rounded-lg border-2 border-input bg-background px-4 py-2 font-mono text-sm"
                value={documentHash}
                onChange={(e) => setDocumentHash(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !documentHash.trim()}
              className="w-full rounded-lg bg-secondary px-4 py-2 font-semibold text-secondary-foreground disabled:opacity-50"
            >
              {submitting ? "Verifying..." : "Verify by Hash"}
            </button>
          </form>
        </div>

        {result && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold mb-4">Result</h3>
            {result.exists && result.isValid ? (
              <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-4">
                <div className="font-semibold text-green-800 mb-2">Certificate Verified ✅</div>
                <div className="text-sm text-green-700">Status: {result.status}</div>
                {result.note && <div className="text-sm text-green-600 mt-2">{result.note}</div>}
                {result.documentHash && (
                  <div className="text-xs text-green-600 mt-2 font-mono">
                    Hash: {result.documentHash}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-4">
                <div className="font-semibold text-red-800 mb-2">Certificate Not Found ❌</div>
                <div className="text-sm text-red-700">
                  {result.error || "Certificate not registered in blockchain"}
                </div>
                {result.documentHash && (
                  <div className="text-xs text-red-600 mt-2 font-mono">
                    Searched Hash: {result.documentHash}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </ThemeProvider>
  );
}