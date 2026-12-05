import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import type { Readable } from "node:stream";
import * as cheerio from "cheerio";
import { UserError } from "./errors.ts";
import { isPublicAddress, privateHostsAllowed, publicLookup } from "./net-guard.ts";

const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 12_000;
export const MAX_JOB_CHARS = 20_000;

function request(url: URL, signal: AbortSignal): Promise<http.IncomingMessage> {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !privateHostsAllowed() && !isPublicAddress(host)) {
    return Promise.reject(new UserError("Alamat tersebut tidak diizinkan"));
  }
  const client = url.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    client
      .get(
        url,
        {
          lookup: publicLookup,
          signal,
          headers: {
            "user-agent": "Mozilla/5.0 (compatible; LamaranBot/2.0)",
            accept: "text/html,application/xhtml+xml",
            "accept-encoding": "gzip, deflate, br",
          },
        },
        resolve,
      )
      .on("error", reject);
  });
}

async function readBody(res: http.IncomingMessage): Promise<string> {
  const encoding = res.headers["content-encoding"];
  let stream: Readable = res;
  const decoder =
    encoding === "gzip" ? createGunzip() : encoding === "br" ? createBrotliDecompress() : encoding === "deflate" ? createInflate() : null;
  if (decoder) {
    res.on("error", (e) => decoder.destroy(e));
    stream = res.pipe(decoder);
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new UserError("Halaman terlalu besar");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const clean = (text: string) =>
  text
    .replace(/[ \t ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_JOB_CHARS);

function htmlToText(html: string): string {
  const $ = cheerio.load(html);
  $("script, style, noscript, template, svg, nav, header, footer, form, iframe").remove();
  $("br").replaceWith("\n");
  $("p, li, div, h1, h2, h3, h4, h5, h6, tr, section, article").append("\n");
  return clean($.root().text());
}

function findJobPosting(node: unknown): string | null {
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findJobPosting(item);
      if (found) return found;
    }
    return null;
  }
  if (!node || typeof node !== "object") return null;
  const record = node as Record<string, unknown>;
  if (record["@type"] === "JobPosting" && typeof record.description === "string") return record.description;
  return findJobPosting(record["@graph"]);
}

export function extractJobText(html: string): string {
  const $ = cheerio.load(html);
  // Data terstruktur JobPosting paling akurat bila situs menyediakannya.
  for (const el of $('script[type="application/ld+json"]').toArray()) {
    try {
      const description = findJobPosting(JSON.parse($(el).text()));
      if (description) return htmlToText(description);
    } catch {
      // JSON-LD rusak diabaikan.
    }
  }
  for (const selector of [".job-description", "#job-description", "[class*='jobDescription']", "[class*='job-description']", "article", "main"]) {
    const found = $(selector).first();
    if (found.length) {
      const text = htmlToText($.html(found));
      if (text.length >= 200) return text;
    }
  }
  return htmlToText(html);
}

export async function fetchJobDescription(input: string): Promise<string> {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new UserError("URL tidak valid");
  }
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    for (let hop = 0; hop < 5; hop++) {
      if (url.protocol !== "http:" && url.protocol !== "https:") throw new UserError("Hanya URL http atau https");
      if (!privateHostsAllowed() && url.port && url.port !== "80" && url.port !== "443") {
        throw new UserError("Port URL tidak diizinkan");
      }
      const res = await request(url, signal);
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume();
        url = new URL(res.headers.location, url);
        continue;
      }
      if (status !== 200) {
        res.destroy();
        throw new UserError(`Situs menolak permintaan (HTTP ${status}). Tempel deskripsinya secara manual.`);
      }
      if (!/text\/html|application\/xhtml|text\/plain/.test(res.headers["content-type"] ?? "")) {
        res.destroy();
        throw new UserError("URL tersebut bukan halaman web");
      }
      const text = extractJobText(await readBody(res));
      if (text.length < 50) {
        throw new UserError("Deskripsi tidak terbaca dari halaman itu. Tempel secara manual.");
      }
      return text;
    }
    throw new UserError("Terlalu banyak pengalihan");
  } catch (error) {
    if (error instanceof UserError) throw error;
    throw new UserError("Gagal mengambil halaman. Tempel deskripsinya secara manual.");
  }
}
