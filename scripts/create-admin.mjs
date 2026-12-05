// Membuat akun admin, atau mengganti kata sandinya bila email sudah ada.
// Pemakaian: npm run create-admin -- email@contoh.com
// Kata sandi dibaca dari ADMIN_PASSWORD; bila kosong, dibuatkan acak.
import { randomBytes } from "node:crypto";
import pg from "pg";
import { hashPassword } from "../src/lib/password.js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !email.includes("@")) {
  console.error("Pemakaian: npm run create-admin -- email@contoh.com");
  process.exit(1);
}
const generated = !process.env.ADMIN_PASSWORD;
const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString("base64url");
if (password.length < 10) {
  console.error("Kata sandi minimal 10 karakter");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query(
  `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin')
   ON CONFLICT (email) DO UPDATE SET password_hash = excluded.password_hash, role = 'admin', disabled = false
   RETURNING id`,
  [email, await hashPassword(password)],
);
await client.query("DELETE FROM sessions WHERE user_id = $1", [rows[0].id]);
await client.end();
console.log(`Akun admin siap: ${email}`);
if (generated) console.log(`Kata sandi: ${password}`);
