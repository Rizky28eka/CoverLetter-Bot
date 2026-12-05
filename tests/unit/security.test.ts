import { afterEach, describe, expect, it, vi } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto";
import { isPublicAddress, resolvePublicHost } from "@/lib/net-guard";
import { hashPassword, verifyPassword } from "@/lib/password";
import { allow } from "@/lib/ratelimit";

afterEach(() => vi.unstubAllEnvs());

describe("kata sandi", () => {
  it("memverifikasi yang benar dan menolak yang salah", async () => {
    const hash = await hashPassword("sandi-rahasia-123");
    expect(hash).not.toContain("sandi-rahasia");
    expect(await verifyPassword("sandi-rahasia-123", hash)).toBe(true);
    expect(await verifyPassword("sandi-salah", hash)).toBe(false);
    expect(await verifyPassword("apa saja", "rusak")).toBe(false);
  });
});

describe("enkripsi", () => {
  it("bolak-balik dan mendeteksi perubahan", () => {
    vi.stubEnv("APP_SECRET", "a".repeat(64));
    const payload = encrypt("app password");
    expect(payload).not.toContain("app password");
    expect(decrypt(payload)).toBe("app password");
    const [iv, tag, data] = payload.split(".");
    const flipped = Buffer.from(data, "base64");
    flipped[0] ^= 1;
    expect(() => decrypt([iv, tag, flipped.toString("base64")].join("."))).toThrow();
  });
  it("menolak berjalan tanpa rahasia", () => {
    vi.stubEnv("APP_SECRET", "");
    expect(() => encrypt("x")).toThrow(/APP_SECRET/);
  });
});

describe("penjaga jaringan", () => {
  it.each(["127.0.0.1", "10.1.2.3", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "::ffff:127.0.0.1", "fd00::1", "fe80::1", "64:ff9b::7f00:1", "2002:7f00:1::", "bukan-ip"])(
    "menolak %s",
    (ip) => expect(isPublicAddress(ip)).toBe(false),
  );
  it.each(["1.1.1.1", "8.8.8.8", "2606:4700:4700::1111"])("mengizinkan %s", (ip) => expect(isPublicAddress(ip)).toBe(true));
  it("menolak nama yang mengarah ke localhost", async () => {
    await expect(resolvePublicHost("localhost")).rejects.toThrow(/tidak diizinkan/);
    await expect(resolvePublicHost("[::1]")).rejects.toThrow(/tidak diizinkan/);
  });
});

describe("pembatas percobaan", () => {
  it("menutup setelah batas dan membuka lagi setelah jendela lewat", () => {
    expect(allow("k", 2, 1000, 0)).toBe(true);
    expect(allow("k", 2, 1000, 1)).toBe(true);
    expect(allow("k", 2, 1000, 2)).toBe(false);
    expect(allow("k", 2, 1000, 1500)).toBe(true);
  });
});
