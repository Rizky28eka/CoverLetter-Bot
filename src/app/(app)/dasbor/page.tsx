import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { countByStatus, getProfile, listApplications } from "@/lib/data";
import { STATUSES, STATUS_LABEL, formatDate, type Status } from "@/lib/types";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const status = STATUSES.includes(params.status as Status) ? (params.status as Status) : null;
  const search = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const [rows, counts, profile] = await Promise.all([listApplications(user.id, status, search), countByStatus(user.id), getProfile(user.id)]);
  const totals = new Map(counts.map((c) => [c.status, c.total]));
  const all = counts.reduce((sum, c) => sum + c.total, 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Lamaran saya</h1>
        <Link href="/lamaran/baru" className="btn btn-primary">Lamaran baru</Link>
      </div>
      {!profile.nama && (
        <p className="card text-sm">Mulai dengan <Link href="/profil" className="link">melengkapi profil dan mengunggah CV</Link> agar hasil AI akurat.</p>
      )}
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/dasbor" className={`btn ${status ? "" : "btn-primary"}`}>Semua ({all})</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/dasbor?status=${s}`} className={`btn ${status === s ? "btn-primary" : ""}`}>{STATUS_LABEL[s]} ({totals.get(s) ?? 0})</Link>
        ))}
      </div>
      <form action="/dasbor" className="flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input className="input" name="q" defaultValue={search} placeholder="Cari posisi atau perusahaan" aria-label="Cari" />
        <button className="btn">Cari</button>
      </form>
      {rows.length === 0 ? (
        <p className="card muted">{all === 0 ? "Belum ada lamaran." : "Tidak ada lamaran yang cocok."}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((a) => (
            <li key={a.id}>
              <Link href={`/lamaran/${a.id}`} className="card flex flex-wrap items-center justify-between gap-3">
                <span>
                  <span className="block font-semibold">{a.posisi}</span>
                  <span className="muted text-sm">{a.perusahaan} · diperbarui {formatDate(a.updated_at)}</span>
                </span>
                <span className="flex gap-2">
                  {a.match_score !== null && <span className="badge">Cocok {a.match_score}%</span>}
                  <span className={`badge chip-${a.status}`}>{STATUS_LABEL[a.status]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
