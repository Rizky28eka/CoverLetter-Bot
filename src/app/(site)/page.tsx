import Link from "next/link";
import { ArticleCard } from "@/components/ui/article-card";
import { Clouds } from "@/components/ui/brand";
import { JsonLd } from "@/components/ui/json-ld";
import { BoardMock, Orbit, ScoreMock } from "@/components/ui/mocks";
import { Container, FeatureCard, SectionHeading } from "@/components/ui/section";
import { ARTICLES } from "@/content/articles";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, pageMeta } from "@/lib/site";

export const metadata = {
  ...pageMeta("Buat Surat Lamaran Kerja dengan AI dan Lacak Lamaran", SITE_DESCRIPTION, "/"),
};

const FAQ = [
  ["Apakah siapa saja bisa mendaftar?", "Bisa. Cukup isi email dan kata sandi di halaman Daftar. Pemakaian AI dibatasi per hari."],
  ["Apakah AI mengarang pengalaman saya?", "AI diperintahkan hanya memakai data profil dan CV Anda. Hasilnya tetap perlu Anda periksa sebelum dikirim."],
  ["Data apa yang dikirim ke AI?", "Profil, teks CV, dan deskripsi lowongan dikirim ke Google Gemini saat Anda meminta dokumen."],
  ["Bisa dalam bahasa Inggris?", "Bisa. Pilih bahasa Indonesia atau Inggris, dengan gaya formal, kreatif, atau percaya diri."],
];

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", name: SITE_NAME, url: SITE_URL, inLanguage: "id-ID" },
            { "@type": "WebApplication", name: SITE_NAME, url: SITE_URL, description: SITE_DESCRIPTION, applicationCategory: "BusinessApplication", operatingSystem: "Web" },
            { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
          ],
        }}
      />

      <section className="sky pt-36 pb-10 text-center">
        <Container className="space-y-6">
          <p className="eyebrow !bg-white/70">Asisten lamaran kerja</p>
          <h1 className="display mx-auto max-w-3xl">Surat lamaran yang terdengar seperti <span className="accent">Anda</span></h1>
          <p className="lead mx-auto max-w-xl">{SITE_DESCRIPTION}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/fitur" className="btn btn-dark">Lihat cara kerjanya <span aria-hidden="true">→</span></Link>
            <Link href="/daftar" className="btn btn-primary">Daftar gratis</Link>
          </div>
          <div className="bob pt-8"><BoardMock /></div>
        </Container>
        <Clouds className="h-32" />
      </section>

      <section className="py-24 text-center">
        <Container className="max-w-2xl space-y-10">
          <SectionHeading center eyebrow="Kenapa ini dibuat" title="Melamar kerja seharusnya tidak mulai dari halaman kosong" />
          {["Setiap lowongan meminta hal yang berbeda.", "Menyalin surat yang sama ke semua perusahaan jarang berhasil.", "Dan setelah terkirim, mudah lupa mana yang perlu ditindaklanjuti."].map((line) => (
            <p key={line} className="reveal font-display text-2xl leading-snug">{line}</p>
          ))}
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <SectionHeading eyebrow="Skor kecocokan" title="Tahu posisi Anda sebelum mengirim">
            <p>Bandingkan CV dengan deskripsi lowongan. Anda melihat apa yang sudah cocok dan persyaratan yang masih kurang.</p>
            <p className="mt-5"><Link className="textlink text-ink" href="/fitur#surat">Surat dan skor <span aria-hidden="true">›</span></Link></p>
          </SectionHeading>
          <div className="reveal"><ScoreMock /></div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <div className="panel-navy grid items-center gap-8 p-8 sm:p-14 lg:grid-cols-2">
            <div className="reveal space-y-4">
              <p className="eyebrow !bg-white/10">Satu alur</p>
              <h2 className="title">Disusun dari data Anda, sampai ke kotak masuk <span className="italic text-iris-soft">perekrut</span></h2>
              <p className="leading-relaxed text-white/75">Isi profil sekali. Tambahkan lowongan, buat dokumennya, sunting, lalu kirim atau unduh.</p>
            </div>
            <Orbit />
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="space-y-10">
          <SectionHeading center eyebrow="Yang Anda dapat" title="Semua kebutuhan satu lamaran" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FeatureCard tint="cream" icon="doc" title="Surat lamaran">Disesuaikan dengan posisi, gaya bahasa, dan bahasa pilihan Anda.</FeatureCard>
            <FeatureCard tint="sage" icon="list" title="Pelacak">Dari draf, terkirim, wawancara, sampai keputusan akhir.</FeatureCard>
            <FeatureCard tint="lilac" icon="mail" title="Email lanjutan">Ucapan terima kasih dan tindak lanjut tanpa bingung merangkai kata.</FeatureCard>
            <FeatureCard tint="peach" icon="shield" title="Data terpisah">Akun masing-masing, kata sandi email disimpan terenkripsi.</FeatureCard>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="space-y-10">
          <SectionHeading center eyebrow="Panduan" title="Bacaan singkat sebelum melamar" />
          <div className="grid gap-5 md:grid-cols-3">{ARTICLES.map((a) => <ArticleCard key={a.slug} article={a} />)}</div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="max-w-3xl space-y-8">
          <SectionHeading center eyebrow="Tanya jawab" title="Hal yang sering ditanyakan" />
          <div className="space-y-3">
            {FAQ.map(([q, a]) => <details key={q} className="card"><summary className="cursor-pointer font-display text-xl">{q}</summary><p className="muted mt-3">{a}</p></details>)}
          </div>
        </Container>
      </section>

      <section className="pt-10">
        <Container>
          <div className="panel-navy reveal space-y-6 px-6 py-20 text-center">
            <h2 className="title mx-auto max-w-xl">Dibangun untuk apa yang <span className="italic text-iris-soft">benar-benar</span> Anda butuhkan</h2>
            <Link href="/daftar" className="btn btn-primary">Daftar gratis</Link>
          </div>
        </Container>
      </section>
    </>
  );
}
