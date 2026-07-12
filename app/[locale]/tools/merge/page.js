"use client";

import { useState } from "react";
import FileDropzone from "@/components/litepdf/FileDropzone";
import ToolShell from "@/components/litepdf/ToolShell";
import { mergePdfs } from "@/lib/pdf/merge";
import { downloadPdfBytes, formatFileSize } from "@/lib/pdf/download";
import {
  canRunFreeOp,
  getRemainingFreeOps,
  recordFreeOp,
} from "@/lib/pdf/usage-limit";

export default function MergeToolPage() {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(null);

  async function handleMerge() {
    setError("");
    setMessage("");

    if (files.length < 2) {
      setError("Add at least two PDFs to merge.");
      return;
    }

    if (!canRunFreeOp()) {
      setError("Daily free limit reached. Upgrade to Pro for unlimited ops.");
      return;
    }

    setBusy(true);
    try {
      const bytes = await mergePdfs(files);
      downloadPdfBytes(bytes, "litepdf-merged.pdf");
      const left = recordFreeOp();
      setRemaining(left);
      setMessage(
        `Merged ${files.length} files · ${formatFileSize(bytes.byteLength)} · ${left} free ops left`
      );
    } catch (err) {
      setError(err?.message || "Could not merge PDFs.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolShell
      title="Merge PDF"
      subtitle="Combine multiple PDFs into one file — instantly, in your browser."
    >
      <FileDropzone
        multiple
        files={files}
        onChange={setFiles}
        label="Drop PDFs to merge"
        hint="Add 2 or more files · reorder by removing & re-adding for now"
      />

      <div className="litepdf-actions">
        <button
          type="button"
          className="litepdf-btn"
          disabled={busy || files.length < 2}
          onClick={handleMerge}
        >
          {busy ? "Merging…" : "Merge & download"}
        </button>
        {files.length > 0 ? (
          <button
            type="button"
            className="litepdf-btn litepdf-btn-ghost"
            onClick={() => {
              setFiles([]);
              setMessage("");
              setError("");
            }}
          >
            Clear
          </button>
        ) : null}
      </div>

      {error ? <p className="litepdf-error">{error}</p> : null}
      {message ? <p className="litepdf-success">{message}</p> : null}
      {remaining !== null ? (
        <p className="litepdf-muted">Remaining today: {remaining}</p>
      ) : (
        <p className="litepdf-muted">
          Free quota checked locally · {getRemainingFreeOps()} left
        </p>
      )}
    </ToolShell>
  );
}
