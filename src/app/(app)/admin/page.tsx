import { createInvite, deleteInvite, setUserDisabled } from "@/app/actions/admin";
import { Input } from "@/components/fields";
import { ActionButton, ActionForm } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { registrationOpen } from "@/lib/registration";
import { formatDate } from "@/lib/types";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const [invites, users] = await Promise.all([
    query<{ id: number; note: string; expires_at: Date }>(
      "SELECT id, note, expires_at FROM invites WHERE used_at IS NULL AND expires_at > now() ORDER BY created_at DESC",
    ),
    query<{ id: number; email: string; role: string; disabled: boolean; created_at: Date }>(
      "SELECT id, email, role, disabled, created_at FROM users ORDER BY id",
    ),
  ]);
  return (
    <>
      <h1>Admin</h1>
      {registrationOpen() ? (
        <p className="card muted text-sm">Pendaftaran terbuka untuk umum. Untuk memakai undangan saja, isi REGISTRATION_OPEN=0 di server.</p>
      ) : (
      <section className="card space-y-4">
        <h2>Undangan</h2>
        <ActionForm action={createInvite} submit="Buat undangan">
          <Input label="Catatan (untuk siapa)" name="note" maxLength={100} />
        </ActionForm>
        {invites.map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-3 text-sm">
            <span>{i.note || "Tanpa catatan"} · berlaku sampai {formatDate(i.expires_at)}</span>
            <ActionButton danger label="Batalkan" action={deleteInvite.bind(null, i.id)} />
          </div>
        ))}
      </section>
      )}
      <section className="card space-y-3">
        <h2>Pengguna</h2>
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="break-all">{u.email} <span className="badge">{u.role}</span> {u.disabled && <span className="badge">nonaktif</span>}</span>
            {u.id !== admin.id && (
              <ActionButton
                label={u.disabled ? "Aktifkan" : "Nonaktifkan"}
                confirm={u.disabled ? undefined : `Nonaktifkan ${u.email}?`}
                action={setUserDisabled.bind(null, u.id, !u.disabled)}
              />
            )}
          </div>
        ))}
      </section>
    </>
  );
}
