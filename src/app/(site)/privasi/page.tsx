import { Container, PageHero } from "@/components/ui/section";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Privasi", "Data apa yang disimpan Lamaran, apa yang dikirim ke pihak lain, dan cara menghapusnya.", "/privasi");

const ITEMS = [
  ["Yang disimpan", "Email akun, kata sandi dalam bentuk hash, profil, CV beserta teksnya, data lamaran, dan dokumen yang dibuat. Semua disimpan di server aplikasi ini, beserta cadangan harian."],
  ["Yang dikirim ke pihak lain", "Saat Anda meminta dokumen AI, profil, teks CV, deskripsi lowongan, dan catatan Anda dikirim ke Google Gemini. Saat Anda mengirim email, isinya diteruskan ke server SMTP yang Anda atur."],
  ["Kata sandi email", "App Password SMTP disimpan terenkripsi dan bisa Anda hapus kapan saja di menu Pengaturan."],
  ["Cookie", "Hanya satu cookie sesi untuk menjaga Anda tetap masuk. Tidak ada pelacak iklan."],
  ["Menghapus data", "CV, lamaran, dokumen, dan pengaturan email bisa dihapus sendiri. Untuk menghapus akun beserta cadangannya, hubungi admin layanan."],
];

export default function Privacy() {
  return (
    <>
      <PageHero eyebrow="Privasi" title="Data Anda, dijelaskan apa adanya" />
      <Container className="max-w-2xl space-y-4 pt-8">
        {ITEMS.map(([title, text]) => <section key={title} className="card space-y-2"><h2>{title}</h2><p className="lead">{text}</p></section>)}
      </Container>
    </>
  );
}
