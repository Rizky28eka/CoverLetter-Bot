import { describe, expect, it, vi } from "vitest";
import { apiKeys, withKeyFallback } from "../../src/lib/ai.ts";

const fail = (status: number) => Object.assign(new Error("gagal"), { status });

describe("kunci cadangan Gemini", () => {
  it("mengurutkan kunci dan membuang yang kosong", () => {
    const env = { GEMINI_API_KEY_10: "j", GEMINI_API_KEY_2: "b", GEMINI_API_KEY: "a", GEMINI_API_KEY_3: " ", GEMINI_MODEL: "m" };
    expect(apiKeys(env)).toEqual(["a", "b", "j"]);
  });

  it("pindah ke kunci berikutnya saat kredit habis", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const run = vi.fn(async (k: string) => { if (k === "a") throw fail(402); return k; });
    await expect(withKeyFallback(["a", "b"], run)).resolves.toBe("b");
  });

  it("tidak mengulang kesalahan permintaan, dan melempar bila semua gagal", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const bad = vi.fn(async () => { throw fail(400); });
    await expect(withKeyFallback(["a", "b"], bad)).rejects.toMatchObject({ status: 400 });
    expect(bad).toHaveBeenCalledTimes(1);
    const empty = vi.fn(async () => { throw fail(429); });
    await expect(withKeyFallback(["a", "b"], empty)).rejects.toMatchObject({ status: 429 });
    expect(empty).toHaveBeenCalledTimes(2);
  });
});
