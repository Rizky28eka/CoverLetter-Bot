import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/ui/brand";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <div className="sky-soft absolute inset-x-0 top-0 -z-10 h-72" />
      <header className="mx-3 mt-3 max-w-4xl rounded-3xl border border-white/60 bg-white/85 shadow-float backdrop-blur-md lg:mx-auto">
        <nav aria-label="Aplikasi" className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 text-sm font-medium">
          <span className="mr-auto"><Logo /></span>
          <Link href="/dasbor">Lamaran</Link>
          <Link href="/profil">Profil &amp; CV</Link>
          <Link href="/pengaturan">Pengaturan</Link>
          {user.role === "admin" && <Link href="/admin">Admin</Link>}
          <form action={logout}><button className="muted cursor-pointer">Keluar</button></form>
        </nav>
      </header>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">{children}</main>
    </>
  );
}
