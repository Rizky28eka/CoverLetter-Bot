import { deleteCv, saveProfile, uploadCv } from "@/app/actions/profile";
import { Input, Textarea } from "@/components/fields";
import { ActionButton, ActionForm } from "@/components/form";
import { requireUser } from "@/lib/auth";
import { getCvInfo, getProfile } from "@/lib/data";
import { formatDate } from "@/lib/types";

export default async function ProfilePage() {
  const user = await requireUser();
  const [p, cv] = await Promise.all([getProfile(user.id), getCvInfo(user.id)]);
  return (
    <>
      <h1>Profil &amp; CV</h1>
      <section className="card space-y-4">
        <h2>CV (PDF)</h2>
        {cv ? (
          <div className="space-y-2">
            <p className="text-sm"><a className="link" href="/api/cv">{cv.filename}</a> · diunggah {formatDate(cv.uploaded_at)}</p>
            <details className="text-sm">
              <summary className="cursor-pointer">Lihat teks yang terbaca</summary>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap">{cv.content}</pre>
            </details>
            <ActionButton danger label="Hapus CV" confirm="Hapus CV?" action={deleteCv} />
          </div>
        ) : (
          <p className="muted text-sm">Belum ada CV.</p>
        )}
        <ActionForm action={uploadCv} submit={cv ? "Ganti CV" : "Unggah CV"} pendingLabel="Membaca PDF…">
          <input className="input" type="file" name="cv" accept="application/pdf" required aria-label="Berkas CV" />
          <p className="hint">Maksimal 5 MB. PDF hasil pindaian (gambar) belum didukung.</p>
        </ActionForm>
      </section>
      <section className="card">
        <h2 className="mb-4">Data pelamar</h2>
        <ActionForm action={saveProfile} submit="Simpan profil">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nama lengkap" name="nama" required maxLength={120} defaultValue={p.nama} />
            <Input label="Email di surat" name="email" type="email" defaultValue={p.email} />
            <Input label="Telepon" name="telepon" maxLength={40} defaultValue={p.telepon} />
            <Input label="Alamat" name="alamat" maxLength={300} defaultValue={p.alamat} />
            <Input label="LinkedIn" name="linkedin" maxLength={200} defaultValue={p.linkedin} />
            <Input label="GitHub / portofolio" name="github" maxLength={200} defaultValue={p.github} />
          </div>
          <Textarea label="Ringkasan diri" name="ringkasan" rows={3} maxLength={2000} defaultValue={p.ringkasan} />
          <Textarea label="Pendidikan" name="pendidikan" maxLength={3000} defaultValue={p.pendidikan} />
          <Textarea label="Pengalaman" name="pengalaman" rows={7} maxLength={8000} defaultValue={p.pengalaman} />
          <Textarea label="Keahlian teknis" name="keahlian_teknis" rows={2} defaultValue={p.keahlian_teknis.join(", ")} hint="Pisahkan dengan koma." />
          <Textarea label="Keahlian non-teknis" name="keahlian_non_teknis" rows={2} defaultValue={p.keahlian_non_teknis.join(", ")} hint="Pisahkan dengan koma." />
        </ActionForm>
      </section>
    </>
  );
}
