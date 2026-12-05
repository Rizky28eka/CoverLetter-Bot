import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { gzipSync } from "node:zlib";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { extractJobText, fetchJobDescription } from "@/lib/job-fetch";

const description = "Dicari desainer grafis yang menguasai Adobe Illustrator, Photoshop, dan mampu bekerja dalam tim.";
const page = `<html><body><nav>Menu</nav><div class="job-description"><p>${description}</p></div><script>jahat()</script></body></html>`;

let server: Server;
let base: string;

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === "/alih") return res.writeHead(302, { location: "/lowongan" }).end();
    if (req.url === "/putar") return res.writeHead(302, { location: "/putar" }).end();
    if (req.url === "/tolak") return res.writeHead(403).end();
    if (req.url === "/besar") return res.writeHead(200, { "content-type": "text/html" }).end("a".repeat(3 * 1024 * 1024));
    if (req.url === "/gzip") return res.writeHead(200, { "content-type": "text/html", "content-encoding": "gzip" }).end(gzipSync(page));
    res.writeHead(200, { "content-type": "text/html" }).end(page);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise((resolve) => server.close(resolve)));
afterEach(() => vi.unstubAllEnvs());

describe("ekstraksi lowongan", () => {
  it("membuang navigasi dan skrip", () => {
    const text = extractJobText(page);
    expect(text).toContain("desainer grafis");
    expect(text).not.toMatch(/Menu|jahat/);
  });
  it("mengutamakan JSON-LD JobPosting", () => {
    const ld = JSON.stringify({ "@graph": [{ "@type": "JobPosting", description: "<p>Dari data terstruktur</p>" }] });
    expect(extractJobText(`<script type="application/ld+json">${ld}</script><body>lain</body>`)).toBe("Dari data terstruktur");
  });
});

describe("pengambilan URL", () => {
  it("menolak alamat internal", async () => {
    await expect(fetchJobDescription(`${base}/lowongan`)).rejects.toThrow(/tidak diizinkan/);
    await expect(fetchJobDescription("http://localhost/")).rejects.toThrow(/tidak diizinkan|Gagal/);
    await expect(fetchJobDescription("http://[::1]/")).rejects.toThrow(/tidak diizinkan/);
    await expect(fetchJobDescription("file:///etc/passwd")).rejects.toThrow(/http/);
    await expect(fetchJobDescription("http://example.com:5432/")).rejects.toThrow(/Port/);
  });
  it("mengikuti pengalihan dan membuka kompresi", async () => {
    vi.stubEnv("ALLOW_PRIVATE_HOSTS", "1");
    expect(await fetchJobDescription(`${base}/alih`)).toContain("desainer grafis");
    expect(await fetchJobDescription(`${base}/gzip`)).toContain("desainer grafis");
  });
  it("memberi pesan jelas saat gagal", async () => {
    vi.stubEnv("ALLOW_PRIVATE_HOSTS", "1");
    await expect(fetchJobDescription(`${base}/tolak`)).rejects.toThrow(/HTTP 403/);
    await expect(fetchJobDescription(`${base}/putar`)).rejects.toThrow(/pengalihan/);
    await expect(fetchJobDescription(`${base}/besar`)).rejects.toThrow(/terlalu besar/);
    await expect(fetchJobDescription("bukan url")).rejects.toThrow(/tidak valid/);
  });
});
