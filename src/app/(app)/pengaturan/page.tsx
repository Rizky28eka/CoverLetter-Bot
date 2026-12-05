import { changePassword } from "@/app/actions/auth";
import { deleteSmtp, saveSmtp } from "@/app/actions/profile";
import { Input } from "@/components/fields";
import { ActionButton, ActionForm } from "@/components/form";
import { requireUser } from "@/lib/auth";
import { getSmtp } from "@/lib/data";

export default async function SettingsPage() {
  const user = await requireUser();
  const smtp = await getSmtp(user.id);
  return (
    <>
      <h1>Pengaturan</h1>
      <p className="muted text-sm">Masuk sebagai {user.email}</p>
      <section className="card space-y-4">
        <h2>Email pengirim (SMTP)</h2>
        <p className="muted text-sm">Untuk Gmail: host smtp.gmail.com, port 465, dan App Password (bukan kata sandi akun). Kata sandi disimpan terenkripsi.</p>
        <ActionForm action={saveSmtp} submit="Simpan">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Host SMTP" name="host" required defaultValue={smtp?.host ?? "smtp.gmail.com"} />
            <Input label="Port" name="port" type="number" required defaultValue={smtp?.port ?? 465} />
            <Input label="Email pengirim" name="username" type="email" required defaultValue={smtp?.username ?? ""} />
            <Input label="App Password" name="password" type="password" autoComplete="new-password" hint={smtp ? "Kosongkan bila tidak diganti." : undefined} />
          </div>
        </ActionForm>
        {smtp && <ActionButton danger label="Hapus pengaturan email" confirm="Hapus pengaturan email?" action={deleteSmtp} />}
      </section>
      <section className="card space-y-4">
        <h2>Ganti kata sandi</h2>
        <ActionForm action={changePassword} submit="Ganti kata sandi">
          <Input label="Kata sandi saat ini" name="current" type="password" required autoComplete="current-password" />
          <Input label="Kata sandi baru" name="password" type="password" required minLength={10} autoComplete="new-password" />
        </ActionForm>
      </section>
    </>
  );
}
