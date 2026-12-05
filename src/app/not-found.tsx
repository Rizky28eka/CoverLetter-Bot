import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-3">Halaman tidak ditemukan</h1>
      <Link className="link" href="/">Kembali ke beranda</Link>
    </main>
  );
}
