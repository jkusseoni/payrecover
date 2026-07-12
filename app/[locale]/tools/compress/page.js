"use client";

import { useState } from "react";
import FileDropzone from "@/components/litepdf/FileDropzone";
import ToolShell from "@/components/litepdf/ToolShell";
import { compressPdf } from "@/lib/pdf/compress";
import { downloadPdfBytes, formatFileSize } from "@/lib/pdf/download";
import {
  canRunFreeOp,
  getRemainingFreeOps,
  recordFreeOp,
} from "@/lib/pdf/usage-limit";

export default function CompressToolPage() {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const file = files[0] || null;

  async function handleCompress() {
    setError("");
    setMessage("");

    if (!file) {
      setError("Choose a PDF to compress.");
      return;
    }

    if (!canRunFreeOp()) {
      setError("Daily free limit reached. Upgrade to Pro for unlimited ops.");
      return;
    }

    setBusy(true);
    try {
      const { bytes, originalSize, newSize } = await compressPdf(file);
      downloadPdfBytes(bytes, "litepdf-compressed.pdf");
      const left = recordFreeOp();
      const saved = originalSize - newSize;
      const pct =
        originalSize > 0 ? Math.round((saved / originalSize) * 100) : 0;
      setMessage(
        `${formatFileSize(originalSize)} → ${formatFileSize(newSize)} (${
          pct > 0 ? `${pct}% smaller` : "repacked"
        }) · ${left} free ops left`
      );
    } catch (err) {
      setError(err?.message || "Could not compress PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolShell
      title="Compress PDF"
      subtitle="Repack and optimize PDFs in your browser. Smart image compression comes with Pro."
      footerNote="MVP uses client-side repacking (object streams). Heavy scanned PDFs will get deeper compression in the Pro server pipeline."
    >
      <FileDropzone
        files={files}
        onChange={setFiles}
        label="Drop a PDF to compress"
        hint="One file · max 10 MB on Free"
      />

      <div className="litepdf-actions">
        <button
          type="button"
          className="litepdf-btn"
          disabled={busy || !file}
          onClick={handleCompress}
        >
          {busy ? "Compressing…" : "Compress & download"}
        </button>
      </div>

      {error ? <p className="litepdf-error">{error}</p> : null}
      {message ? <p className="litepdf-success">{message}</p> : null}
      <p className="litepdf-muted">
        Free quota · {getRemainingFreeOps()} ops left today
      </p>
    </ToolShell>
  );
}
