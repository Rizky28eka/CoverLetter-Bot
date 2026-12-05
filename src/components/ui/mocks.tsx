// Ilustrasi antarmuka dengan data contoh.
import { DotIcon } from "./brand";

export function BoardMock() {
  const rows = [
    ["Desainer Grafis", "PT Contoh Kreatif", "Wawancara", "wawancara", 86],
    ["Staf Pemasaran Digital", "CV Contoh Niaga", "Terkirim", "terkirim", 74],
    ["Admin Konten", "Studio Contoh", "Draf", "draf", 68],
  ] as const;
  return (
    <div className="floating mx-auto grid max-w-4xl overflow-hidden text-left sm:grid-cols-[170px_1fr]" aria-label="Contoh tampilan daftar lamaran" role="img">
      <div className="hidden space-y-3 bg-navy p-4 text-sm text-white sm:block">
        <p className="font-bold">lamaran</p>
        {["Lamaran saya", "Profil & CV", "Pengaturan"].map((t, i) => <p key={t} className={`rounded-lg px-2 py-1.5 ${i ? "text-white/60" : "bg-white/12"}`}>{t}</p>)}
      </div>
      <div className="space-y-3 p-5">
        <p className="font-display text-2xl">Lamaran saya</p>
        {rows.map(([role, company, label, status, score]) => (
          <div key={role} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
            <div className="min-w-0"><p className="truncate font-semibold">{role}</p><p className="muted truncate text-xs">{company}</p></div>
            <div className="flex shrink-0 gap-2"><span className="badge hidden sm:inline-block">Cocok {score}%</span><span className={`badge chip-${status}`}>{label}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScoreMock() {
  return (
    <div className="map relative overflow-hidden rounded-panel p-6 sm:p-12" role="img" aria-label="Contoh hasil skor kecocokan">
      <div className="floating bob mx-auto max-w-sm space-y-3 p-5">
        <div className="flex items-baseline justify-between"><p className="font-display text-2xl">Skor kecocokan</p><p className="font-display text-3xl text-iris">86%</p></div>
        <div className="h-2 rounded-full bg-mist"><div className="h-2 w-[86%] rounded-full bg-iris" /></div>
        <p className="notice notice-ok">Menguasai Illustrator dan Photoshop</p>
        <p className="notice notice-ok">Pengalaman magang desain</p>
        <p className="notice notice-error">Belum ada portofolio video</p>
      </div>
    </div>
  );
}

export function Orbit() {
  const nodes = [["Profil", "user", "left-1/2 top-0"], ["Lowongan", "target", "left-full top-1/2"], ["Dokumen", "doc", "left-1/2 top-full"], ["Email", "mail", "left-0 top-1/2"]] as const;
  return (
    <div className="relative mx-auto my-14 aspect-square w-56 sm:w-72">
      <div className="absolute inset-0 rounded-full border border-dashed border-white/30" />
      <div className="absolute inset-0 m-auto grid size-20 place-items-center rounded-2xl bg-iris-soft text-iris"><DotIcon name="shield" /></div>
      {nodes.map(([label, icon, position]) => (
        <div key={label} className={`absolute -translate-x-1/2 -translate-y-1/2 text-center ${position}`}>
          <div className="glass mx-auto grid size-16 place-items-center !bg-[#2a2a6e]"><DotIcon name={icon} /></div>
          <p className="mt-1 text-xs">{label}</p>
        </div>
      ))}
    </div>
  );
}
