"use client";

import { useEffect, useState } from "react";
import FileDropzone from "@/components/litepdf/FileDropzone";
import ToolShell from "@/components/litepdf/ToolShell";
import { getPdfPageCount, splitPdf } from "@/lib/pdf/split";
import { downloadPdfBytes, formatFileSize } from "@/lib/pdf/download";
import {
  canRunFreeOp,
  getRemainingFreeOps,
  recordFreeOp,
} from "@/lib/pdf/usage-limit";

export default function SplitToolPage() {
  const [files, setFiles] = useState([]);
  const [range, setRange] = useState("1");
  const [pageCount, setPageCount] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const file = files[0] || null;

  useEffect(() => {
    let cancelled = false;
    async function loadCount() {
      if (!file) {
        setPageCount(null);
        return;
      }
      try {
        const count = await getPdfPageCount(file);
        if (!cancelled) {
          setPageCount(count);
          setRange(count > 1 ? `1-${count}` : "1");
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setPageCount(null);
          setError(err?.message || "Could not read PDF.");
        }
      }
    }
    loadCount();
    return () => {
      cancelled = true;
    };
  }, [file]);

  async function handleSplit() {
    setError("");
    setMessage("");

    if (!file) {
      setError("Choose a PDF to split.");
      return;
    }

    if (!canRunFreeOp()) {
      setError("Daily free limit reached. Upgrade to Pro for unlimited ops.");
      return;
    }

    setBusy(true);
    try {
      const { bytes, selectedCount } = await splitPdf(file, range);
      downloadPdfBytes(bytes, "litepdf-split.pdf");
      const left = recordFreeOp();
      setMessage(
        `Extracted ${selectedCount} page(s) · ${formatFileSize(bytes.byteLength)} · ${left} free ops left`
      );
    } catch (err) {
      setError(err?.message || "Could not split PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolShell
      title="Split PDF"
      subtitle="Extract the pages you need. Use ranges like 1-3,5,8."
    >
      <FileDropzone
        files={files}
        onChange={setFiles}
        label="Drop a PDF to split"
        hint="One file · pick page ranges below"
      />

      <label className="litepdf-field">
        <span>Page ranges</span>
        <input
          type="text"
          value={range}
          onChange={(event) => setRange(event.target.value)}
          placeholder="1-3,5"
          disabled={!file}
        />
        {pageCount ? (
          <small>This PDF has {pageCount} page{pageCount === 1 ? "" : "s"}</small>
        ) : null}
      </label>

      <div className="litepdf-actions">
        <button
          type="button"
          className="litepdf-btn"
          disabled={busy || !file}
          onClick={handleSplit}
        >
          {busy ? "Splitting…" : "Split & download"}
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
