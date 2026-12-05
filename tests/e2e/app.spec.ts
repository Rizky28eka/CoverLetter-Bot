import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { ADMIN, FAKE_HTTP_PORT, FAKE_SMTP_PORT, INVITE_PORT } from "./env";

const fake = `http://127.0.0.1:${FAKE_HTTP_PORT}`;
const USER = { email: "budi@uji.test", password: "sandi-budi-uji-123" };
let applicationUrl = "";
let documentApi = "";

test.describe.configure({ mode: "serial" });

async function login(page: Page, account: { email: string; password: string }) {
  await page.goto("/masuk");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Kata sandi").fill(account.password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page.getByRole("heading", { name: "Lamaran saya" })).toBeVisible();
}

async function cvPdf() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  pdf.addPage().drawText("Budi Uji, magang desain grafis di Studio Contoh selama enam bulan", { x: 40, y: 700, size: 12, font });
  return Buffer.from(await pdf.save());
}

test("halaman terlindungi dan login salah ditolak", async ({ page, request }) => {
  await page.goto("/profil");
  await expect(page).toHaveURL(/\/masuk$/);
  expect((await request.get("/api/dokumen/1")).status()).toBe(401);
  expect((await request.get("/api/cv")).status()).toBe(401);
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Kata sandi").fill("salah-sekali");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("Email atau kata sandi salah");
  await expect(page.getByLabel("Email")).toHaveValue(ADMIN.email);
});

test("daftar sendiri dari beranda, isi profil, unggah CV", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Daftar gratis" }).first().click();
  await expect(page.getByLabel("Kode undangan")).toHaveCount(0);
  await page.getByLabel("Email").fill(USER.email);
  await page.getByLabel("Kata sandi").fill(USER.password);
  await page.getByRole("button", { name: "Buat akun" }).click();
  await expect(page).toHaveURL(/\/profil$/);
  await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/dasbor$/);

  await page.goto("/profil");
  await page.getByLabel("Nama lengkap").fill("Budi Uji");
  await page.getByLabel("Keahlian teknis").fill("Illustrator, Photoshop");
  await page.getByRole("button", { name: "Simpan profil" }).click();
  await expect(page.getByRole("status")).toContainText("Profil disimpan");
  await page.reload();
  await expect(page.getByLabel("Keahlian teknis")).toHaveValue("Illustrator, Photoshop");

  await page.getByLabel("Berkas CV").setInputFiles({ name: "palsu.pdf", mimeType: "application/pdf", buffer: Buffer.from("bukan pdf") });
  await page.getByRole("button", { name: "Unggah CV" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("bukan PDF");
  await page.getByLabel("Berkas CV").setInputFiles({ name: "cv-budi.pdf", mimeType: "application/pdf", buffer: await cvPdf() });
  await page.getByRole("button", { name: "Unggah CV" }).click();
  await expect(page.getByRole("link", { name: "cv-budi.pdf" })).toBeVisible();
});

test("email yang sudah terdaftar ditolak", async ({ page }) => {
  await page.goto("/daftar");
  await page.getByLabel("Email").fill(USER.email);
  await page.getByLabel("Kata sandi").fill("sandi-lain-uji-123");
  await page.getByRole("button", { name: "Buat akun" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("Email sudah terdaftar");
});

test("mode undangan: wajib kode dan hanya sekali pakai", async ({ page, browser }) => {
  const base = `http://localhost:${INVITE_PORT}`;
  await login(page, ADMIN);
  await page.context().clearCookies();
  await page.goto(`${base}/masuk`);
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Kata sandi").fill(ADMIN.password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dasbor$/);
  await page.goto(`${base}/admin`);
  await page.getByRole("button", { name: "Buat undangan" }).click();
  const invite = (await page.getByRole("status").innerText()).match(/http\S+kode=\S+/)![0];
  for (const [email, expected] of [["satu@uji.test", null], ["dua@uji.test", "tidak valid atau sudah dipakai"]] as const) {
    const context = await browser.newContext();
    const guest = await context.newPage();
    await guest.goto(invite);
    await guest.getByLabel("Email").fill(email);
    await guest.getByLabel("Kata sandi").fill("sandi-tamu-uji-123");
    await guest.getByRole("button", { name: "Buat akun" }).click();
    if (expected) await expect(guest.locator("p[role=alert]")).toContainText(expected);
    else await expect(guest).toHaveURL(/\/profil$/);
    await context.close();
  }
});

test("buat lamaran, ambil deskripsi dari URL, buat surat, sunting, ekspor", async ({ page, request }) => {
  await login(page, USER);
  await page.getByRole("link", { name: "Lamaran baru" }).click();
  await page.getByLabel("Posisi yang dilamar").fill("Desainer Grafis");
  await page.getByLabel("Nama perusahaan").fill("PT A/B Kreatif");
  await page.getByLabel("URL lowongan (opsional)").fill(`${fake}/lowongan`);
  await page.getByRole("button", { name: "Ambil deskripsi" }).click();
  await expect(page.getByLabel("Deskripsi pekerjaan")).toHaveValue(/desainer grafis/);
  await page.getByRole("button", { name: "Simpan lamaran" }).click();
  await expect(page).toHaveURL(/\/lamaran\/\d+$/);
  applicationUrl = page.url();

  await page.getByRole("button", { name: "Buat dokumen" }).click();
  const doc = page.getByTestId("dokumen");
  await expect(doc).toHaveCount(1);
  await expect(doc).toContainText("Cocok 82%");
  await expect(doc).toContainText("Belum ada portofolio video");
  await expect(doc.getByLabel("Subjek")).toHaveValue("Lamaran Kerja - Desainer Grafis - Budi Uji");

  // Prompt yang dikirim memuat data pengguna ini, termasuk teks CV.
  const prompts: string[] = await (await request.get(`${fake}/_prompts`)).json();
  expect(prompts.at(-1)).toContain("Studio Contoh");

  // Muat ulang tidak menggandakan apa pun.
  await page.reload();
  await page.reload();
  await expect(doc).toHaveCount(1);

  await doc.getByLabel("Isi").fill("Surat yang sudah saya sunting.");
  await doc.getByRole("button", { name: "Simpan suntingan" }).click();
  await expect(doc.getByRole("status")).toContainText("Perubahan disimpan");

  for (const [label, magic] of [["Unduh PDF", "%PDF"], ["Unduh DOCX", "PK"]]) {
    const [download] = await Promise.all([page.waitForEvent("download"), doc.getByRole("link", { name: label }).click()]);
    expect((await readFile(await download.path())).subarray(0, magic.length).toString()).toBe(magic);
    expect(download.suggestedFilename()).toContain("PT_A_B_Kreatif");
  }
  documentApi = (await doc.getByRole("link", { name: "Unduh PDF" }).getAttribute("href"))!;
});

test("kirim email: kegagalan terlihat, keberhasilan mengubah status", async ({ page, request }) => {
  page.on("dialog", (d) => d.accept());
  await login(page, USER);
  await page.goto("/pengaturan");
  await page.getByLabel("Host SMTP").fill("127.0.0.1");
  await page.getByLabel("Port").fill(String(FAKE_SMTP_PORT));
  await page.getByLabel("Email pengirim").fill("budi@uji.test");
  await page.getByLabel("App Password").fill("salah");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("disimpan");

  await page.goto(applicationUrl);
  const doc = page.getByTestId("dokumen").first();
  await doc.getByLabel("Alamat email tujuan").fill("hrd@uji.test");
  await doc.getByRole("button", { name: "Kirim email" }).click();
  await expect(doc.locator("p[role=alert]")).toContainText("Login SMTP gagal");

  await page.goto("/pengaturan");
  await page.getByLabel("App Password").fill("apppassword");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("disimpan");

  await page.goto(applicationUrl);
  await doc.getByLabel("Alamat email tujuan").fill("hrd@uji.test");
  await doc.getByRole("button", { name: "Kirim email" }).click();
  await expect(doc).toContainText("Terkirim ke hrd@uji.test");
  await expect(page.locator("main .badge").first()).toHaveText("Terkirim");

  const mails = await (await request.get(`${fake}/_mails`)).json();
  expect(mails).toHaveLength(1);
  expect(mails[0].text).toContain("sudah saya sunting");
  expect(mails[0].attachments.map((a: { filename: string }) => a.filename)).toEqual(["Surat_Lamaran_PT_A_B_Kreatif_Desainer_Grafis.pdf", "cv-budi.pdf"]);
});

test("kegagalan AI tidak memakan jatah; batas harian ditegakkan", async ({ page }) => {
  await login(page, USER);
  await page.goto(applicationUrl);
  await page.getByLabel("Jenis dokumen").selectOption("tindak_lanjut");
  await page.getByLabel("Catatan untuk AI (opsional)").fill("PAKSA-GAGAL");
  await page.getByRole("button", { name: "Buat dokumen" }).click();
  await expect(page.locator("p[role=alert]").first()).toContainText("AI gagal");
  await expect(page.getByText("Pemakaian AI hari ini 1/3")).toBeVisible();
  await page.getByLabel("Catatan untuk AI (opsional)").fill("");
  for (const count of [2, 3]) {
    await page.getByRole("button", { name: "Buat dokumen" }).click();
    await expect(page.getByTestId("dokumen")).toHaveCount(count);
  }
  await page.getByRole("button", { name: "Buat dokumen" }).click();
  await expect(page.locator("p[role=alert]").first()).toContainText("Batas 3 permintaan");
});

test("pengguna lain tidak bisa melihat data", async ({ page }) => {
  await login(page, ADMIN);
  await expect(page.getByText("Belum ada lamaran.")).toBeVisible();
  const response = await page.goto(applicationUrl);
  expect(response!.status()).toBe(404);
  expect((await page.request.get(documentApi)).status()).toBe(404);
  expect((await page.request.get("/api/cv")).status()).toBe(404);
});

test("pencarian, filter, hapus lamaran, dan tampilan ponsel", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  await page.setViewportSize({ width: 375, height: 800 });
  await login(page, USER);
  await page.goto("/dasbor?status=ditolak");
  await expect(page.getByText("Tidak ada lamaran yang cocok.")).toBeVisible();
  await page.goto("/dasbor");
  await page.getByLabel("Cari").fill("a/b");
  await page.getByRole("button", { name: "Cari" }).click();
  await page.getByRole("link", { name: /Desainer Grafis/ }).click();
  await expect(page).toHaveURL(applicationUrl);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: "test-results/ponsel.png", fullPage: true });
  await page.getByText("Detail lowongan dan status").click();
  await page.getByRole("button", { name: "Hapus lamaran" }).click();
  await expect(page.getByText("Belum ada lamaran.")).toBeVisible();
});

test("admin menonaktifkan akun", async ({ page, browser }) => {
  page.on("dialog", (d) => d.accept());
  const other = await browser.newPage();
  await login(other, USER);
  await login(page, ADMIN);
  await page.goto("/admin");
  await page.getByText(USER.email).locator("..").getByRole("button", { name: "Nonaktifkan" }).click();
  await expect(page.getByText("nonaktif", { exact: true })).toBeVisible();
  await other.goto("/dasbor");
  await expect(other).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await other.close();
});
