import Link from "next/link";
import { deleteDocument, saveDocument, sendDocument } from "@/app/actions/applications";
import { DOC_LABEL, formatDate, type Doc } from "@/lib/types";
import { CopyButton } from "./copy-button";
import { Input, Textarea } from "./fields";
import { ActionButton, ActionForm } from "./form";

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="label">{title}</p>
      <ul className="list-disc pl-5 text-sm">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
    </div>
  );
}

export function DocumentCard({ doc, open, hasCv, hasSmtp }: { doc: Doc; open: boolean; hasCv: boolean; hasSmtp: boolean }) {
  return (
    <details className="card" open={open} data-testid="dokumen">
      <summary className="cursor-pointer font-semibold">
        {DOC_LABEL[doc.type]} <span className="muted text-sm font-normal">· {formatDate(doc.created_at)}</span>
        {doc.match_score !== null && <span className="badge ml-2">Cocok {doc.match_score}%</span>}
        {doc.sent_at && <span className="badge ml-2">Terkirim ke {doc.sent_to}</span>}
      </summary>
      <div className="mt-4 space-y-4">
        {(doc.strengths.length > 0 || doc.gaps.length > 0) && (
          <div className="grid gap-4 sm:grid-cols-2">
            <List title="Yang cocok" items={doc.strengths} />
            <List title="Yang masih kurang" items={doc.gaps} />
          </div>
        )}
        <ActionForm action={saveDocument} submit="Simpan suntingan">
          <input type="hidden" name="id" value={doc.id} />
          <Input label="Subjek" name="subject" maxLength={200} defaultValue={doc.subject} />
          <Textarea label="Isi" name="content" rows={16} required maxLength={30000} defaultValue={doc.content} />
        </ActionForm>
        <div className="flex flex-wrap items-start gap-2">
          <CopyButton text={doc.content} />
          <a className="btn" href={`/api/dokumen/${doc.id}?format=pdf`}>Unduh PDF</a>
          <a className="btn" href={`/api/dokumen/${doc.id}?format=docx`}>Unduh DOCX</a>
          <ActionButton danger label="Hapus" confirm="Hapus dokumen ini?" action={deleteDocument.bind(null, doc.id)} />
        </div>
        <p className="hint">Unduhan dan email memakai isi yang terakhir disimpan.</p>
        {doc.type !== "saran_cv" && (
          <div className="border-t pt-4" style={{ borderColor: "var(--line)" }}>
            {hasSmtp ? (
              <ActionForm action={sendDocument} submit="Kirim email" pendingLabel="Mengirim…" confirm="Kirim email ini sekarang?">
                <input type="hidden" name="id" value={doc.id} />
                <Input label="Alamat email tujuan" name="to" type="email" required />
                {hasCv && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="attach_cv" value="1" defaultChecked={doc.type === "surat_lamaran"} /> Lampirkan CV
                  </label>
                )}
              </ActionForm>
            ) : (
              <p className="text-sm">Untuk mengirim dari aplikasi, <Link href="/pengaturan" className="link">atur akun email pengirim</Link>.</p>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
