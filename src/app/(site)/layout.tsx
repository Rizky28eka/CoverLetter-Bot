import Link from "next/link";
import { Logo } from "@/components/ui/brand";
import { Container } from "@/components/ui/section";
import { SiteHeader } from "@/components/ui/site-header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <footer className="mt-24 bg-navy py-14 text-sm text-white/70">
        <Container className="flex flex-wrap justify-between gap-8">
          <div className="max-w-xs space-y-3"><Logo light /><p>Asisten surat lamaran dan pelacak lamaran kerja berbahasa Indonesia.</p></div>
          <nav aria-label="Kaki halaman" className="grid grid-cols-2 gap-x-12 gap-y-2">
            <Link href="/fitur">Fitur</Link><Link href="/masuk">Masuk</Link>
            <Link href="/panduan">Panduan</Link><Link href="/daftar">Daftar</Link>
            <Link href="/privasi">Privasi</Link>
          </nav>
        </Container>
      </footer>
    </>
  );
}
