import type { Metadata } from "next";
import { AuthShell } from "@/components/ui/auth-shell";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions/auth";
import { Input } from "@/components/fields";
import { ActionForm } from "@/components/form";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Masuk", robots: { index: false, follow: true } };

export default async function LoginPage() {
  if (await currentUser()) redirect("/dasbor");
  return (
    <AuthShell>
      <h1 className="mb-1">Masuk</h1>
      <p className="muted mb-6 text-sm">Belum punya akun? <Link className="link" href="/daftar">Daftar</Link></p>
      <div className="card">
        <ActionForm action={login} submit="Masuk">
          <Input label="Email" name="email" type="email" required autoComplete="email" />
          <Input label="Kata sandi" name="password" type="password" required autoComplete="current-password" />
        </ActionForm>
      </div>
    </AuthShell>
  );
}
