export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tone: "cream" | "sage" | "lilac";
  sections: { heading: string; paragraphs: string[] }[];
};

export const ARTICLES: Article[] = [
  {
    slug: "cara-menulis-surat-lamaran-kerja",
    title: "Cara menulis surat lamaran kerja yang dibaca sampai selesai",
    description: "Struktur empat bagian untuk surat lamaran yang ringkas, relevan, dan tidak terdengar seperti salinan.",
    date: "2026-12-05",
    tone: "cream",
    sections: [
      { heading: "Buka dengan tujuan", paragraphs: ["Sebutkan posisi yang Anda lamar dan dari mana Anda mengetahuinya. Satu atau dua kalimat sudah cukup."] },
      { heading: "Hubungkan pengalaman dengan kebutuhan", paragraphs: ["Pilih dua atau tiga persyaratan terpenting di lowongan, lalu tunjukkan pengalaman nyata yang menjawabnya.", "Angka membantu, tetapi hanya pakai angka yang bisa Anda jelaskan saat wawancara."] },
      { heading: "Jelaskan alasan memilih perusahaan", paragraphs: ["Satu hal spesifik tentang perusahaan lebih meyakinkan daripada pujian umum."] },
      { heading: "Tutup dengan ajakan yang sopan", paragraphs: ["Sampaikan bahwa Anda siap berdiskusi, sebutkan lampiran, dan cantumkan kontak yang aktif."] },
    ],
  },
  {
    slug: "menyesuaikan-cv-dengan-lowongan",
    title: "Menyesuaikan CV dengan lowongan tanpa mengarang",
    description: "Langkah praktis mencocokkan kata kunci dan menata ulang pengalaman agar relevan dengan posisi.",
    date: "2026-12-05",
    tone: "sage",
    sections: [
      { heading: "Baca lowongan dua kali", paragraphs: ["Tandai keahlian yang diulang dan tugas utama yang disebut paling awal. Di situlah prioritas perekrut."] },
      { heading: "Pakai istilah yang sama", paragraphs: ["Jika lowongan menulis nama alat atau metode tertentu dan Anda menguasainya, tulis dengan nama yang sama."] },
      { heading: "Naikkan yang relevan", paragraphs: ["Pindahkan pengalaman paling relevan ke bagian atas dan ringkas yang tidak berhubungan."] },
      { heading: "Jujur soal kekurangan", paragraphs: ["Persyaratan yang belum terpenuhi bisa menjadi rencana belajar. Jangan dituliskan sebagai keahlian."] },
    ],
  },
  {
    slug: "email-tindak-lanjut-lamaran",
    title: "Kapan dan bagaimana mengirim email tindak lanjut",
    description: "Waktu yang wajar untuk menanyakan status lamaran dan isi email yang tidak terkesan mendesak.",
    date: "2026-12-05",
    tone: "lilac",
    sections: [
      { heading: "Beri waktu", paragraphs: ["Ikuti tenggat yang disebut perusahaan. Jika tidak ada, menunggu sekitar satu sampai dua minggu adalah patokan yang umum."] },
      { heading: "Tulis singkat", paragraphs: ["Sebutkan posisi dan tanggal melamar, tegaskan minat Anda, lalu tanyakan status dengan sopan."] },
      { heading: "Setelah wawancara", paragraphs: ["Kirim ucapan terima kasih dalam satu atau dua hari, dan singgung satu hal yang dibahas."] },
    ],
  },
];
