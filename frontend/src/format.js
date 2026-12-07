// Helpers for showing model answers cleanly.

// The back end appends locators like "[Page 1, Section: 7. Repayment]" to document answers.
// They are already shown as clickable references, so hide them from the answer text.
export function stripLocators(text) {
  return String(text || "")
    .replace(/\s*\[(?:Page|Text|Document lines?)\b[^\[\]]*\]/gi, "")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

// Turns **bold** into segments and keeps line breaks. Returns [{lines:[[{text,bold}]]}] style data
// that the chat renders as plain React text (no HTML injection).
export function parseAnswer(text) {
  return stripLocators(text)
    .split(/\n{2,}/)
    .map((para) =>
      para.split("\n").map((line) =>
        line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part) =>
          /^\*\*[^*]+\*\*$/.test(part) ? { text: part.slice(2, -2), bold: true } : { text: part.replace(/\*\*/g, ""), bold: false }
        )
      )
    );
}
