import type { Metadata } from "next";
import { AuthShell } from "@/components/ui/auth-shell";
import Link from "next/link";
import { register } from "@/app/actions/auth";
import { Input } from "@/components/fields";
import { ActionForm } from "@/components/form";
import { currentUser } from "@/lib/auth";
import { registrationOpen } from "@/lib/registration";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Daftar akun", description: "Buat akun Lamaran untuk menyusun surat lamaran dan melacak lamaran kerja.", alternates: { canonical: "/daftar" } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ kode?: string }> }) {
  if (await currentUser()) redirect("/dasbor");
  const { kode } = await searchParams;
  const open = registrationOpen();
  return (
    <AuthShell>
      <h1 className="mb-6">Daftar</h1>
      <div className="card">
        <ActionForm action={register} submit="Buat akun">
          {!open && <Input label="Kode undangan" name="code" required defaultValue={typeof kode === "string" ? kode : ""} />}
          <input type="text" name="situs" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <Input label="Email" name="email" type="email" required autoComplete="email" />
          <Input label="Kata sandi" name="password" type="password" required minLength={10} autoComplete="new-password" hint="Minimal 10 karakter." />
        </ActionForm>
        <p className="hint mt-4">Dengan mendaftar, data Anda diproses seperti dijelaskan di halaman <Link className="link" href="/privasi">Privasi</Link>.</p>
      </div>
      <p className="mt-4 text-sm"><Link className="link" href="/masuk">Sudah punya akun? Masuk</Link></p>
    </AuthShell>
  );
}
