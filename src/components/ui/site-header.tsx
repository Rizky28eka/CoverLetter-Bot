"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./brand";

const MENU = [
  { title: "Surat & skor", text: "Surat lamaran yang disesuaikan, lengkap dengan skor kecocokan.", href: "/fitur#surat", tint: "cream" },
  { title: "Pelacak lamaran", text: "Status, tanggal, dan catatan setiap lamaran di satu tempat.", href: "/fitur#pelacak", tint: "sage" },
  { title: "Email & ekspor", text: "Kirim dari akun email Anda atau unduh PDF dan DOCX.", href: "/fitur#email", tint: "lilac" },
];
const LINKS = [["Panduan", "/panduan"], ["Privasi", "/privasi"]] as const;

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  // Tutup menu setiap berpindah halaman.
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(null);
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const toggle = (name: string) => setOpen((v) => (v === name ? null : name));
  const cards = (
    <div className="grid gap-3 md:grid-cols-3">
      {MENU.map((m) => (
        <Link key={m.href} href={m.href} onClick={() => setOpen(null)} className={`tint tint-${m.tint} !p-4`}>
          <span className="flex justify-between font-display text-lg">{m.title}<span aria-hidden="true">↗</span></span>
          <span className="muted mt-2 block text-sm">{m.text}</span>
        </Link>
      ))}
    </div>
  );

  return (
    <>
      {open && <button aria-label="Tutup menu" tabIndex={-1} className="fixed inset-0 z-30 bg-navy/40" onClick={() => setOpen(null)} />}
      <header className="fixed inset-x-3 top-3 z-40 mx-auto max-w-6xl rounded-3xl border border-white/60 bg-white/85 shadow-float backdrop-blur-md">
        <nav aria-label="Utama" className="flex items-center gap-6 px-5 py-3 text-sm font-medium">
          <span className="mr-auto"><Logo /></span>
          <button className="hidden cursor-pointer md:block" aria-expanded={open === "fitur"} onClick={() => toggle("fitur")}>Fitur ▾</button>
          {LINKS.map(([label, href]) => <Link key={href} href={href} className="hidden md:block">{label}</Link>)}
          <Link href="/masuk" className="hidden sm:block">Masuk</Link>
          <Link href="/daftar" className="btn btn-primary !py-2">Daftar</Link>
          <button className="btn !px-3 !py-2 md:hidden" aria-expanded={open === "mobile"} onClick={() => toggle("mobile")}>{open === "mobile" ? "Tutup" : "Menu"}</button>
        </nav>
        {open === "fitur" && <div className="hidden border-t border-line p-4 md:block">{cards}</div>}
        {open === "mobile" && (
          <div className="max-h-[75vh] space-y-4 overflow-auto border-t border-line p-4 md:hidden">
            {cards}
            <div className="flex flex-col gap-3 font-medium">
              <Link href="/fitur">Semua fitur</Link>
              {LINKS.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
              <Link href="/masuk">Masuk</Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
