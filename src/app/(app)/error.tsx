"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="card space-y-3">
      <p>Terjadi kesalahan. Silakan coba lagi.</p>
      <button className="btn" onClick={reset}>Muat ulang</button>
    </div>
  );
}
