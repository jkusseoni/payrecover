import { PDFDocument } from "pdf-lib";

/**
 * Parse a page range string like "1-3,5,7-8" into 0-based indices.
 * @param {string} rangeText
 * @param {number} pageCount
 * @returns {number[]}
 */
export function parsePageRanges(rangeText, pageCount) {
  const trimmed = rangeText.trim();
  if (!trimmed) {
    throw new Error("Enter page ranges, e.g. 1-3,5");
  }

  const indices = new Set();

  for (const part of trimmed.split(",")) {
    const token = part.trim();
    if (!token) continue;

    if (token.includes("-")) {
      const [startRaw, endRaw] = token.split("-");
      const start = Number(startRaw);
      const end = Number(endRaw);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end < start ||
        end > pageCount
      ) {
        throw new Error(`Invalid range: ${token}`);
      }
      for (let page = start; page <= end; page += 1) {
        indices.add(page - 1);
      }
    } else {
      const page = Number(token);
      if (!Number.isInteger(page) || page < 1 || page > pageCount) {
        throw new Error(`Invalid page: ${token}`);
      }
      indices.add(page - 1);
    }
  }

  if (!indices.size) {
    throw new Error("No valid pages selected.");
  }

  return [...indices].sort((a, b) => a - b);
}

/**
 * Split a PDF by extracting selected pages into a new document.
 * @param {File} file
 * @param {string} rangeText
 * @returns {Promise<{ bytes: Uint8Array, pageCount: number, selectedCount: number }>}
 */
export async function splitPdf(file, rangeText) {
  if (!file) {
    throw new Error("Choose a PDF to split.");
  }

  const input = await file.arrayBuffer();
  const source = await PDFDocument.load(input, { ignoreEncryption: true });
  const pageCount = source.getPageCount();
  const pageIndices = parsePageRanges(rangeText, pageCount);

  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, pageIndices);
  pages.forEach((page) => output.addPage(page));

  const bytes = await output.save({ useObjectStreams: true });
  return { bytes, pageCount, selectedCount: pageIndices.length };
}

/**
 * @param {File} file
 * @returns {Promise<number>}
 */
export async function getPdfPageCount(file) {
  const input = await file.arrayBuffer();
  const doc = await PDFDocument.load(input, { ignoreEncryption: true });
  return doc.getPageCount();
}
