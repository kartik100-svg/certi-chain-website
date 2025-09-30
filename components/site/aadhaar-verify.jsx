"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Modal from "./modal"

export default function AadhaarVerify({
  onSuccess,
  inline = false,
  defaultOpen = false,
  title = "Aadhaar Verification",
}) {
  const [open, setOpen] = useState(defaultOpen || inline)
  const [aadhaar, setAadhaar] = useState("")
  const [info, setInfo] = useState("")

  const router = useRouter()

  const masked = useMemo(() => {
    if (aadhaar.length < 4) return ""
    return `${aadhaar.slice(0, 4)}-xxxx-xxxx`
  }, [aadhaar])

  function sendOtp() {
    if (aadhaar.length < 4) { // just minimal validation
      setInfo("Enter at least 4 digits.")
      return
    }

    // Call onSuccess to pass Aadhaar to parent
    onSuccess?.(aadhaar)

    // Navigate to issue-certificate page
    router.push("/issue-certificate")
  }

  const content = (
    <div className="space-y-4">
      <div className="rounded-xl bg-accent/60 text-accent-foreground p-3 text-sm">
        Aadhaar-based verification is mandatory for secure access.
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Aadhaar Number</label>
        <input
          inputMode="numeric"
          maxLength={12}
          placeholder="Enter Aadhaar number"
          className="w-full rounded-lg border-2 border-input bg-background px-4 py-2"
          value={aadhaar}
          onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))}
        />
        {masked && <div className="mt-1 text-xs text-muted-foreground">Masked: {masked}</div>}
      </div>

      <button
        type="button"
        onClick={sendOtp}
        className="w-full rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
        disabled={aadhaar.length < 4}
      >
        Send OTP
      </button>

      {info && <p className="text-xs text-muted-foreground">{info}</p>}
    </div>
  )

  if (inline) return content

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
      >
        Verify with Aadhaar
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        actions={
          <button onClick={() => setOpen(false)} className="rounded-lg bg-muted px-4 py-2 font-medium">
            Cancel
          </button>
        }
      >
        {content}
      </Modal>
    </>
  )
}

export function AadhaarBadge({ aadhaar }) {
  if (!aadhaar) return null
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
      ✅ Aadhaar Verified • {`${aadhaar.slice(0, 4)}-xxxx-xxxx`}
    </div>
  )
}
