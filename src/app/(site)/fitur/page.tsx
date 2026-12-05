import { BoardMock, ScoreMock } from "@/components/ui/mocks";
import { Container, FeatureCard, PageHero, SectionHeading } from "@/components/ui/section";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Fitur: Surat Lamaran AI, Skor Kecocokan, Pelacak Lamaran", "Lihat fitur Lamaran: surat dan skor kecocokan, pelacak status lamaran, email tindak lanjut, serta ekspor PDF dan DOCX.", "/fitur");

export default function Features() {
  return (
    <>
      <PageHero eyebrow="Fitur" title={<>Dari CV sampai email, <span className="accent">tersambung</span></>} />
      <Container className="space-y-28 pt-10">
        <section id="surat" className="grid scroll-mt-28 items-center gap-12 lg:grid-cols-2">
          <SectionHeading eyebrow="Surat & skor" title="Surat yang disesuaikan per lowongan">
            <p>Unggah CV, tempel deskripsi lowongan atau ambil dari URL, lalu pilih gaya dan bahasa. Anda mendapat surat, skor kecocokan, kelebihan, dan kekurangan. Saran perbaikan CV juga tersedia.</p>
          </SectionHeading>
          <ScoreMock />
        </section>
        <section id="pelacak" className="scroll-mt-28 space-y-10">
          <SectionHeading center eyebrow="Pelacak lamaran" title="Tidak ada lagi lamaran yang terlupa">
            <p>Simpan posisi, perusahaan, sumber, tanggal, dan catatan. Saring berdasarkan status atau cari dengan kata kunci.</p>
          </SectionHeading>
          <BoardMock />
        </section>
        <section id="email" className="scroll-mt-28 space-y-10">
          <SectionHeading center eyebrow="Email & ekspor" title="Sunting, kirim, atau unduh" />
          <div className="grid gap-4 md:grid-cols-3">
            <FeatureCard tint="lilac" icon="mail" title="Kirim dari akun Anda">Pakai SMTP milik sendiri, misalnya Gmail dengan App Password.</FeatureCard>
            <FeatureCard tint="cream" icon="doc" title="PDF dan DOCX">Unduh hasil yang sudah Anda sunting.</FeatureCard>
            <FeatureCard tint="sage" icon="user" title="CV terlampir">Lampirkan CV yang sudah diunggah saat mengirim.</FeatureCard>
          </div>
        </section>
      </Container>
    </>
  );
}
