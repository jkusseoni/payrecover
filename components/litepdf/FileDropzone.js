"use client";

import { useCallback, useId, useState } from "react";
import { formatFileSize } from "@/lib/pdf/download";

/**
 * Drag-and-drop PDF picker.
 * @param {{
 *   multiple?: boolean;
 *   files: File[];
 *   onChange: (files: File[]) => void;
 *   maxFiles?: number;
 *   label?: string;
 *   hint?: string;
 * }} props
 */
export default function FileDropzone({
  multiple = false,
  files,
  onChange,
  maxFiles = 20,
  label = "Drop PDFs here",
  hint = "or click to browse · PDF only · max 10 MB each",
}) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const acceptFiles = useCallback(
    (list) => {
      const incoming = [...list].filter((file) => {
        const isPdf =
          file.type === "application/pdf" ||
          file.name.toLowerCase().endsWith(".pdf");
        return isPdf;
      });

      if (!incoming.length) {
        setError("Please choose PDF files only.");
        return;
      }

      const oversized = incoming.find((file) => file.size > 10 * 1024 * 1024);
      if (oversized) {
        setError(`“${oversized.name}” is over 10 MB. Free tier max is 10 MB.`);
        return;
      }

      setError("");
      if (multiple) {
        const next = [...files, ...incoming].slice(0, maxFiles);
        onChange(next);
      } else {
        onChange(incoming.slice(0, 1));
      }
    },
    [files, maxFiles, multiple, onChange]
  );

  return (
    <div className="litepdf-dropzone-wrap">
      <label
        htmlFor={inputId}
        className={`litepdf-dropzone ${dragging ? "is-dragging" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          acceptFiles(event.dataTransfer.files);
        }}
      >
        <span className="litepdf-dropzone-icon" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect
              x="8"
              y="4"
              width="24"
              height="32"
              rx="3"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M14 16h12M14 22h12M14 28h8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="litepdf-dropzone-label">{label}</span>
        <span className="litepdf-dropzone-hint">{hint}</span>
        <input
          id={inputId}
          type="file"
          accept="application/pdf,.pdf"
          multiple={multiple}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files?.length) {
              acceptFiles(event.target.files);
              event.target.value = "";
            }
          }}
        />
      </label>

      {error ? <p className="litepdf-error">{error}</p> : null}

      {files.length > 0 ? (
        <ul className="litepdf-file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`}>
              <span className="litepdf-file-name">{file.name}</span>
              <span className="litepdf-file-meta">{formatFileSize(file.size)}</span>
              <button
                type="button"
                className="litepdf-file-remove"
                onClick={() =>
                  onChange(files.filter((_, fileIndex) => fileIndex !== index))
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
