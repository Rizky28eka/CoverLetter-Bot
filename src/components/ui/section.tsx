import type { ReactNode } from "react";
import { Clouds, DotIcon, type IconName } from "./brand";

export const Container = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 ${className}`}>{children}</div>
);

export function SectionHeading({ eyebrow, title, children, center = false }: { eyebrow: string; title: ReactNode; children?: ReactNode; center?: boolean }) {
  return (
    <div className={`reveal space-y-4 ${center ? "mx-auto max-w-2xl text-center" : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="title">{title}</h2>
      {children && <div className="lead">{children}</div>}
    </div>
  );
}

export function FeatureCard({ tint, icon, title, children }: { tint: "sage" | "cream" | "lilac" | "peach"; icon: IconName; title: string; children: ReactNode }) {
  return (
    <article className={`reveal tint tint-${tint} space-y-3`}>
      <DotIcon name={icon} className="text-(--ink-tint)" />
      <h3>{title}</h3>
      <p className="muted text-[.95rem] leading-relaxed">{children}</p>
    </article>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="sky pt-36 pb-32 text-center">
      <Container className="max-w-3xl space-y-5">
        <p className="eyebrow !bg-white/70">{eyebrow}</p>
        <h1 className="display">{title}</h1>
        {children}
      </Container>
      <Clouds className="-z-10 h-28" />
    </section>
  );
}
