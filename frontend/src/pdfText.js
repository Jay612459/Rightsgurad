// Reads the selectable text of a PDF in the browser (nothing is uploaded for this step).
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export class PdfError extends Error {
  constructor(message) { super(message); this.name = "PdfError"; }
}

// Turn one page's text items into paragraphs: same line -> joined, wrapped line -> space,
// bigger vertical gap -> blank line. Joining wrapped lines helps the back end match quotes.
function pageText(items) {
  let out = "";
  let lastY = null, lastH = 10, lineFont = null;
  for (const it of items) {
    if (typeof it.str !== "string") continue;
    const y = it.transform[5];
    const h = it.height || Math.abs(it.transform[3]) || 10;
    if (lastY !== null && Math.abs(y - lastY) > h * 0.5) {
      const gap = Math.abs(lastY - y);
      if (gap > lastH * 1.7) out += "\n\n";
      else if (it.fontName !== lineFont) out += "\n";
      else out += " ";
      lineFont = it.fontName;
    } else if (lastY === null) {
      lineFont = it.fontName;
    }
    out += it.str;
    lastY = y;
    lastH = h;
  }
  return out.replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

// Returns { text, pageStarts } where pageStarts[n] is the character offset where page n+1 begins.
export async function readPdf(file) {
  const data = new Uint8Array(await file.arrayBuffer());
  let doc;
  try {
    doc = await pdfjs.getDocument({ data }).promise;
  } catch (e) {
    if (e && e.name === "PasswordException")
      throw new PdfError("This PDF is password protected. Remove the password and try again.");
    throw new PdfError("This PDF could not be read. The file may be damaged.");
  }
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    pages.push(pageText((await page.getTextContent()).items));
  }
  const pageStarts = [];
  let text = "";
  pages.forEach((p, k) => {
    if (k > 0) text += "\n\n";
    pageStarts.push(text.length);
    text += p;
  });
  if (text.replace(/\s/g, "").length < 20)
    throw new PdfError("This PDF has no selectable text. It may be a scan. Scanned PDFs are not supported yet.");
  return { text, pageStarts };
}
