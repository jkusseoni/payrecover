import { PDFDocument } from "pdf-lib";

/**
 * Merge multiple PDF files into one.
 * @param {File[]} files
 * @returns {Promise<Uint8Array>}
 */
export async function mergePdfs(files) {
  if (!files?.length) {
    throw new Error("Add at least one PDF to merge.");
  }

  const merged = await PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }

  return merged.save({ useObjectStreams: true });
}
