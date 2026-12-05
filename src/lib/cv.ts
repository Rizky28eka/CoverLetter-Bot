import { extractText, getDocumentProxy } from "unpdf";
import { UserError } from "./errors.ts";

export const MAX_CV_BYTES = 5 * 1024 * 1024;
const MAX_PAGES = 20;
const MAX_CHARS = 30_000;

export async function readCvText(data: Uint8Array): Promise<string> {
  if (data.byteLength > MAX_CV_BYTES) throw new UserError("Ukuran CV maksimal 5 MB");
  if (Buffer.from(data.subarray(0, 5)).toString("latin1") !== "%PDF-") throw new UserError("Berkas bukan PDF");
  let text: string;
  try {
    // pdf.js memindahkan buffer yang diterimanya, jadi berikan salinan.
    const pdf = await getDocumentProxy(new Uint8Array(data));
    if (pdf.numPages > MAX_PAGES) throw new UserError(`CV maksimal ${MAX_PAGES} halaman`);
    text = (await extractText(pdf, { mergePages: true })).text;
  } catch (error) {
    if (error instanceof UserError) throw error;
    throw new UserError("PDF tidak bisa dibaca (rusak atau terkunci)");
  }
  text = text.replace(/\u0000/g, "").trim();
  if (text.length < 30) {
    throw new UserError("Tidak ada teks di PDF ini. CV hasil pindaian (gambar) belum didukung.");
  }
  return text.slice(0, MAX_CHARS);
}
