// Tiruan Gemini, situs lowongan, dan SMTP untuk pengujian e2e.
import { createServer } from "node:http";
import { simpleParser } from "mailparser";
import { SMTPServer } from "smtp-server";

const [httpPort, smtpPort] = process.argv.slice(2).map(Number);
const mails = [];
const prompts = [];

new SMTPServer({
  secure: false,
  disabledCommands: ["STARTTLS"],
  allowInsecureAuth: true,
  onAuth(auth, _session, done) {
    if (auth.password !== "apppassword") return done(new Error("ditolak"));
    done(null, { user: auth.username });
  },
  onData(stream, _session, done) {
    simpleParser(stream).then((mail) => {
      mails.push({
        to: mail.to.text,
        subject: mail.subject,
        text: mail.text,
        attachments: mail.attachments.map((a) => ({ filename: a.filename, size: a.size })),
      });
      done();
    }, done);
  },
}).listen(smtpPort, "127.0.0.1");

createServer((req, res) => {
  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", () => {
    const json = (value, status = 200) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(value));
    if (req.url === "/_mails") return json(mails);
    if (req.url === "/_prompts") return json(prompts);
    if (req.url === "/lowongan") {
      return res
        .writeHead(200, { "content-type": "text/html" })
        .end('<div class="job-description">Dibutuhkan desainer grafis yang menguasai Illustrator dan mampu bekerja sama dalam tim kreatif.</div>');
    }
    if (req.url.includes(":generateContent")) {
      prompts.push(body);
      if (body.includes("PAKSA-GAGAL")) return json({ error: { code: 500, message: "gagal", status: "INTERNAL" } }, 500);
      const result = { subject: "", content: "Yth. Tim Rekrutmen,\n\nIni surat buatan AI tiruan.", match_score: 82, strengths: ["Menguasai Illustrator"], gaps: ["Belum ada portofolio video"] };
      return json({ candidates: [{ content: { role: "model", parts: [{ text: JSON.stringify(result) }] }, finishReason: "STOP" }] });
    }
    json({ ok: true });
  });
}).listen(httpPort, "127.0.0.1");
