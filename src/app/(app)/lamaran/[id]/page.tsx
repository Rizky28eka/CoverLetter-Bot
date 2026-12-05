import { notFound } from "next/navigation";
import { deleteApplication, generateDocument } from "@/app/actions/applications";
import { ApplicationForm } from "@/components/application-form";
import { DocumentCard } from "@/components/document-card";
import { Select, Textarea } from "@/components/fields";
import { ActionButton, ActionForm } from "@/components/form";
import { aiConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth";
import { aiLimit, aiUsedToday, getApplication, getCvInfo, getSmtp, listDocuments } from "@/lib/data";
import { DOC_LABEL, DOC_TYPES, LANGUAGES, STATUS_LABEL, STYLES } from "@/lib/types";

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0 || id > 2_147_483_647) notFound();
  const application = await getApplication(user.id, id);
  if (!application) notFound();
  const [documents, cv, smtp, used] = await Promise.all([listDocuments(user.id, id), getCvInfo(user.id), getSmtp(user.id), aiUsedToday(user.id)]);

  return (
    <>
      <div>
        <h1>{application.posisi}</h1>
        <p className="muted">{application.perusahaan} · <span className={`badge chip-${application.status}`}>{STATUS_LABEL[application.status]}</span></p>
      </div>

      <details className="card">
        <summary className="cursor-pointer font-semibold">Detail lowongan dan status</summary>
        <div className="mt-4 space-y-4">
          {/* key: muat ulang isian bila status diubah oleh pengiriman email */}
          <ApplicationForm key={`${application.status}-${application.tanggal_lamar}`} application={application} />
          <ActionButton danger label="Hapus lamaran" confirm="Hapus lamaran beserta semua dokumennya?" action={deleteApplication.bind(null, id)} />
        </div>
      </details>

      <section className="card space-y-4">
        <h2>Buat dengan AI</h2>
        {!aiConfigured() && <p className="notice notice-error">Fitur AI belum aktif: kunci API Gemini belum diisi di server.</p>}
        <ActionForm action={generateDocument} submit="Buat dokumen" pendingLabel="AI sedang menulis…">
          <input type="hidden" name="application_id" value={id} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Select label="Jenis dokumen" name="type" options={DOC_TYPES.map((t) => [t, DOC_LABEL[t]] as const)} />
            <Select label="Gaya penulisan" name="style" options={STYLES.map((s) => [s, s] as const)} />
            <Select label="Bahasa" name="language" options={LANGUAGES.map((s) => [s, s] as const)} />
          </div>
          <Textarea label="Catatan untuk AI (opsional)" name="notes" rows={2} maxLength={1000} placeholder="Contoh: tekankan pengalaman magang" />
          <p className="hint">{cv ? `CV dipakai: ${cv.filename}` : "Belum ada CV yang diunggah."} · Pemakaian AI hari ini {used}/{aiLimit()}. Profil, CV, dan deskripsi lowongan dikirim ke Google Gemini.</p>
        </ActionForm>
      </section>

      <section className="space-y-3">
        <h2>Dokumen ({documents.length})</h2>
        {documents.length === 0 && <p className="card muted">Belum ada dokumen.</p>}
        {documents.map((doc, index) => (
          <DocumentCard key={doc.id} doc={doc} open={index === 0} hasCv={Boolean(cv)} hasSmtp={Boolean(smtp)} />
        ))}
      </section>
    </>
  );
}
