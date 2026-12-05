import nodemailer from "nodemailer";
import { UserError } from "./errors.ts";
import { privateHostsAllowed, resolvePublicHost } from "./net-guard.ts";

export const SMTP_PORTS = [465, 587];

export type Smtp = { host: string; port: number; username: string; password: string };
export type Mail = {
  fromName: string;
  to: string;
  subject: string;
  text: string;
  attachments: { filename: string; content: Buffer; contentType: string }[];
};

export async function sendMail(smtp: Smtp, mail: Mail): Promise<void> {
  if (!privateHostsAllowed() && !SMTP_PORTS.includes(smtp.port)) throw new UserError("Port SMTP harus 465 atau 587");
  // Sambungkan ke alamat yang sudah diperiksa; nama host tetap dipakai untuk verifikasi sertifikat.
  const address = await resolvePublicHost(smtp.host);
  const transport = nodemailer.createTransport({
    host: address,
    port: smtp.port,
    secure: smtp.port === 465,
    requireTLS: !privateHostsAllowed(),
    tls: { servername: smtp.host },
    auth: { user: smtp.username, pass: smtp.password },
    connectionTimeout: 15_000,
    socketTimeout: 30_000,
  });
  try {
    await transport.sendMail({
      from: { name: mail.fromName, address: smtp.username },
      to: { name: "", address: mail.to },
      subject: mail.subject,
      text: mail.text,
      attachments: mail.attachments,
    });
  } catch (error) {
    const code = (error as { code?: string }).code;
    console.error("Gagal mengirim email:", code);
    if (code === "EAUTH") throw new UserError("Login SMTP gagal. Untuk Gmail, gunakan App Password.");
    throw new UserError("Email gagal dikirim. Periksa pengaturan SMTP.");
  } finally {
    transport.close();
  }
}
