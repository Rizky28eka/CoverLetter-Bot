import { Document, Packer, Paragraph, TextRun } from "docx";
import { PDFDocument, StandardFonts, type PDFFont } from "pdf-lib";

const PAGE = { width: 595.28, height: 841.89, margin: 64, size: 11, leading: 16 };

const REPLACEMENTS: Record<string, string> = { "→": "->", "←": "<-", "−": "-", "‑": "-", "✓": "v", "\t": "    " };

/** Font bawaan PDF hanya mendukung WinAnsi; karakter lain diganti agar ekspor tidak gagal. */
function encodable(font: PDFFont, text: string): string {
  const supported = new Set(font.getCharacterSet());
  return Array.from(text.normalize("NFC"), (ch) => {
    if (ch === "\n" || supported.has(ch.codePointAt(0)!)) return ch;
    return REPLACEMENTS[ch] ?? "?";
  }).join("");
}

export function wrapLine(line: string, fits: (s: string) => boolean): string[] {
  if (fits(line)) return [line];
  const out: string[] = [];
  let current = "";
  for (const word of line.split(" ")) {
    const candidate = current ? `${current} ${word}` : word;
    if (fits(candidate)) {
      current = candidate;
      continue;
    }
    if (current) out.push(current);
    current = word;
    // Kata yang lebih panjang dari satu baris (misalnya URL) dipotong.
    while (!fits(current) && current.length > 1) {
      let cut = current.length - 1;
      while (cut > 1 && !fits(current.slice(0, cut))) cut--;
      out.push(current.slice(0, cut));
      current = current.slice(cut);
    }
  }
  out.push(current);
  return out;
}

export async function toPdf(title: string, content: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const maxWidth = PAGE.width - PAGE.margin * 2;
  let page = pdf.addPage([PAGE.width, PAGE.height]);
  let y = PAGE.height - PAGE.margin;
  for (const paragraph of encodable(font, content.replace(/\r\n?/g, "\n")).split("\n")) {
    for (const line of wrapLine(paragraph, (s) => font.widthOfTextAtSize(s, PAGE.size) <= maxWidth)) {
      if (y < PAGE.margin) {
        page = pdf.addPage([PAGE.width, PAGE.height]);
        y = PAGE.height - PAGE.margin;
      }
      page.drawText(line, { x: PAGE.margin, y, size: PAGE.size, font });
      y -= PAGE.leading;
    }
  }
  return pdf.save();
}

export async function toDocx(title: string, content: string): Promise<Buffer> {
  const doc = new Document({
    title,
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    sections: [{ children: content.replace(/\r\n?/g, "\n").split("\n").map((line) => new Paragraph({ children: [new TextRun(line)] })) }],
  });
  return Packer.toBuffer(doc);
}

export function fileName(parts: string[], extension: string): string {
  const base = parts.join("_").normalize("NFKD").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 80);
  return `${base || "dokumen"}.${extension}`;
}
