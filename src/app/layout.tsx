import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ayamística — Portal do Squad",
  description:
    "Squad de agentes de IA de social media da Ayamística — organograma, pipeline, metas e consciência.",
};

const NAV = [
  { href: "/", label: "Dashboard", icon: "✦" },
  { href: "/squad", label: "Squad & Organograma", icon: "🜁" },
  { href: "/ceo", label: "CEO — Aya", icon: "🌙" },
  { href: "/pipeline", label: "Pipeline", icon: "🜂" },
  { href: "/calendario", label: "Calendário", icon: "🗓" },
  { href: "/metricas", label: "Métricas & Metas", icon: "🜄" },
  { href: "/conhecimento", label: "Base de Conhecimento", icon: "📜" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="flex min-h-screen">
          <aside className="hidden w-64 shrink-0 flex-col border-r border-mystic-800 bg-mystic-900/60 p-5 md:flex">
            <Link href="/" className="mb-8 block">
              <div className="h-display text-2xl text-gold-400">Ayamística</div>
              <div className="text-xs text-mystic-400">
                Portal do Squad · @ayamística
              </div>
            </Link>
            <nav className="flex flex-col gap-1">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="rounded-xl px-3 py-2 text-sm text-mystic-200 transition hover:bg-mystic-800 hover:text-gold-300"
                >
                  <span className="mr-2 opacity-70">{n.icon}</span>
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto pt-8 text-[11px] leading-relaxed text-mystic-500">
              Consciência: CSE v3.8
              <br />
              Meta ativa: 10.000 seguidores / 30 dias
            </div>
          </aside>
          <main className="flex-1 overflow-x-hidden p-5 md:p-8">
            <div className="mb-4 flex flex-wrap gap-2 md:hidden">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="chip">
                  {n.label}
                </Link>
              ))}
            </div>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
