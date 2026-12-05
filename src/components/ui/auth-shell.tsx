import { Clouds, Logo } from "./brand";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="sky min-h-screen px-4 pt-10 pb-40">
      <div className="mx-auto max-w-sm space-y-6">
        <Logo />
        <div>{children}</div>
      </div>
      <Clouds className="-z-10 h-36" />
    </main>
  );
}
