import { expect, test } from "@playwright/test";

const PAGES = ["/", "/fitur", "/panduan", "/panduan/cara-menulis-surat-lamaran-kerja", "/privasi"];

test("halaman publik punya metadata SEO, satu h1, dan tidak melebar di ponsel", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const titles = new Set<string>();
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of PAGES) {
    expect((await page.goto(path))!.status()).toBe(200);
    titles.add(await page.title());
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
    expect(new URL((await page.locator('link[rel="canonical"]').getAttribute("href"))!).pathname).toBe(path);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    for (const block of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(block);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
  expect(titles.size).toBe(PAGES.length);
  expect(errors).toEqual([]);
});

test("berkas SEO tersedia dan halaman privat tidak diindeks", async ({ page, request }) => {
  expect(await (await request.get("/robots.txt")).text()).toMatch(/Sitemap: .*sitemap\.xml/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/panduan/email-tindak-lanjut-lamaran");
  expect(sitemap).not.toContain("/dasbor");
  for (const path of ["/manifest.webmanifest", "/icon.svg", "/opengraph-image", "/apple-icon"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  for (const path of ["/masuk", "/desain"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  }
  expect((await request.get("/panduan/tidak-ada")).status()).toBe(404);
});

test("menu fitur dan menu ponsel", async ({ page }) => {
  await page.goto("/");
  const fitur = page.getByRole("button", { name: "Fitur ▾" });
  await fitur.click();
  await expect(fitur).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(fitur).toHaveAttribute("aria-expanded", "false");
  await fitur.click();
  await page.locator('header a[href="/fitur#pelacak"]:visible').click();
  await expect(page).toHaveURL(/\/fitur#pelacak$/);
  await expect(fitur).toHaveAttribute("aria-expanded", "false");
  await page.setViewportSize({ width: 375, height: 800 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("link", { name: "Semua fitur" }).click();
  await expect(page).toHaveURL(/\/fitur$/);
});

test("tangkapan layar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [name, path, width] of [["beranda", "/", 1280], ["beranda-ponsel", "/", 375], ["masuk", "/masuk", 1280]] as const) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(path);
    await page.screenshot({ path: `shots/${name}.png`, fullPage: true });
  }
});
