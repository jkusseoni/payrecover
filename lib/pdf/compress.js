import { PDFDocument } from "pdf-lib";

/**
 * Basic client-side PDF optimize/repack.
 * Full image recompression lands in Pro (server-side) later.
 * @param {File} file
 * @returns {Promise<{ bytes: Uint8Array, originalSize: number, newSize: number }>}
 */
export async function compressPdf(file) {
  if (!file) {
    throw new Error("Choose a PDF to compress.");
  }

  const originalSize = file.size;
  const input = await file.arrayBuffer();
  const source = await PDFDocument.load(input, { ignoreEncryption: true });

  const optimized = await PDFDocument.create();
  const pages = await optimized.copyPages(source, source.getPageIndices());
  pages.forEach((page) => optimized.addPage(page));

  const bytes = await optimized.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });

  return {
    bytes,
    originalSize,
    newSize: bytes.byteLength,
  };
}
