import type { Metadata } from "next";
import { DotIcon, type IconName } from "@/components/ui/brand";
import { Orbit, ScoreMock } from "@/components/ui/mocks";
import { Container, FeatureCard, PageHero } from "@/components/ui/section";
import { STATUSES, STATUS_LABEL } from "@/lib/types";

export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

const COLORS = ["ink", "navy", "iris", "iris-soft", "mist", "slate", "sage", "cream", "lilac", "peach"];
const ICONS: IconName[] = ["doc", "target", "mail", "list", "user", "shield"];

export default function Design() {
  return (
    <>
      <PageHero eyebrow="Design system" title={<>Token dan <span className="accent">pola</span></>} />
      <Container className="space-y-14 pt-8">
        <section className="space-y-4"><h2>Warna</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{COLORS.map((c) => <div key={c} className="card !p-2"><div className="h-16 rounded-xl" style={{ background: `var(--color-${c})` }} /><p className="mt-1 font-mono text-xs">{c}</p></div>)}</div></section>
        <section className="space-y-4"><h2>Tipografi</h2><p className="display">Judul besar <span className="accent">beraksen</span></p><h2>Judul bagian, Newsreader</h2><p className="lead">Teks isi memakai DM Sans.</p><p className="eyebrow">Label kecil DM Mono</p></section>
        <section className="space-y-4"><h2>Tombol dan label</h2><div className="flex flex-wrap items-center gap-3"><button className="btn btn-primary">Utama</button><button className="btn btn-dark">Gelap</button><button className="btn">Netral</button><button className="btn btn-danger">Hapus</button>{STATUSES.map((s) => <span key={s} className={`badge chip-${s}`}>{STATUS_LABEL[s]}</span>)}</div></section>
        <section className="space-y-4"><h2>Isian</h2><div className="card max-w-md space-y-3"><label className="block"><span className="label">Label</span><input className="input" placeholder="Isian" /></label><p className="notice notice-ok">Berhasil</p><p className="notice notice-error">Gagal</p></div></section>
        <section className="space-y-4"><h2>Ikon titik</h2><div className="flex gap-6 text-iris">{ICONS.map((i) => <DotIcon key={i} name={i} />)}</div></section>
        <section className="space-y-4"><h2>Kartu bernuansa</h2><div className="grid gap-4 sm:grid-cols-4">{(["sage", "cream", "lilac", "peach"] as const).map((t, i) => <FeatureCard key={t} tint={t} icon={ICONS[i]} title={t}>Contoh isi kartu.</FeatureCard>)}</div></section>
        <section className="space-y-4"><h2>Panel</h2><div className="panel-navy p-8"><Orbit /></div><ScoreMock /></section>
      </Container>
    </>
  );
}
