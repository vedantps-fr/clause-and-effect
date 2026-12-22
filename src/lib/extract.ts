/**
 * Read text from a lease file entirely in the browser.
 * Supports .pdf, .txt and .md. Nothing is uploaded anywhere.
 */
export async function extractPdfText(data: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  const document = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    let text = "";
    for (const item of content.items) {
      if ("str" in item) {
        text += item.str + (item.hasEOL ? "\n" : " ");
      }
    }
    pages.push(text.trim());
  }

  await document.destroy();
  return pages.filter(Boolean).join("\n\n");
}

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  const isPdf = file.type === "application/pdf" || name.endsWith(".pdf");
  const isPlainText =
    file.type.startsWith("text/") ||
    name.endsWith(".txt") ||
    name.endsWith(".md") ||
    name.endsWith(".text");

  if (isPdf) {
    const text = await extractPdfText(await file.arrayBuffer());
    if (text.replace(/\s+/g, " ").trim().length < 40) {
      throw new Error(
        "We couldn't find selectable text in that PDF. It may be a scan — paste the text instead.",
      );
    }
    return text;
  }

  if (isPlainText) {
    const text = await file.text();
    if (!text.trim()) {
      throw new Error("That file is empty. Paste the lease text or try another file.");
    }
    return text;
  }

  throw new Error("Please use a PDF, .txt or .md file — or paste the lease text directly.");
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
