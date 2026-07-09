import Link from "next/link";
import { listContents } from "@/lib/store";
import { fmtData } from "@/lib/ui-helpers";

export const dynamic = "force-dynamic";

export default async function CalendarioPage() {
  const contents = await listContents();
  const fila = contents.filter((c) =>
    ["aprovado", "agendado"].includes(c.status)
  );
  const publicados = contents.filter((c) =>
    ["publicado", "analisado"].includes(c.status)
  );

  // Próximos 14 dias
  const dias: { data: Date; itens: typeof contents }[] = [];
  for (let i = 0; i < 14; i++) {
    const data = new Date();
    data.setHours(0, 0, 0, 0);
    data.setDate(data.getDate() + i);
    const itens = contents.filter((c) => {
      if (!c.agendadoPara) return false;
      const d = new Date(c.agendadoPara);
      return d.toDateString() === data.toDateString();
    });
    dias.push({ data, itens });
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="h-display text-3xl text-moon">Calendário & Fila de Publicações</h1>
        <p className="text-sm text-mystic-400">
          Cadência alvo: 1 post estratégico/dia (evoluindo para 2) + stories
          diários. O Luan agenda nos horários de pico da audiência.
        </p>
      </header>

      <section>
        <h2 className="h-display mb-3 text-xl text-moon">Próximos 14 dias</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {dias.map(({ data, itens }) => {
            const hoje = data.toDateString() === new Date().toDateString();
            return (
              <div
                key={data.toISOString()}
                className={`card !p-3 ${hoje ? "border-gold-500/60" : ""}`}
              >
                <div className="text-xs text-mystic-400">
                  {data.toLocaleDateString("pt-BR", { weekday: "short" })}
                </div>
                <div className={`h-display text-lg ${hoje ? "text-gold-300" : "text-mystic-100"}`}>
                  {data.getDate().toString().padStart(2, "0")}/
                  {(data.getMonth() + 1).toString().padStart(2, "0")}
                </div>
                <div className="mt-1 space-y-1">
                  {itens.map((c) => (
                    <Link
                      key={c.id}
                      href={`/conteudo/${c.id}`}
                      className="block truncate rounded-lg bg-mystic-700/60 px-2 py-1 text-[11px] text-mystic-100 hover:bg-mystic-700"
                      title={c.titulo}
                    >
                      {new Date(c.agendadoPara!).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      · {c.titulo}
                    </Link>
                  ))}
                  {itens.length === 0 && (
                    <div className="text-[10px] text-mystic-600">— livre —</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="h-display mb-3 text-xl text-moon">📥 Fila (aprovados/agendados)</h2>
          <div className="space-y-2">
            {fila.map((c) => (
              <Link
                key={c.id}
                href={`/conteudo/${c.id}`}
                className="flex items-center justify-between gap-2 rounded-xl bg-mystic-800/60 px-3 py-2 text-sm hover:bg-mystic-800"
              >
                <span className="truncate text-mystic-100">{c.titulo}</span>
                <span className="shrink-0 text-xs text-mystic-400">
                  {c.agendadoPara ? fmtData(c.agendadoPara) : "aguardando horário"}
                </span>
              </Link>
            ))}
            {fila.length === 0 && (
              <p className="text-sm text-mystic-400">Fila vazia.</p>
            )}
          </div>
        </div>
        <div className="card">
          <h2 className="h-display mb-3 text-xl text-moon">✅ Publicados</h2>
          <div className="space-y-2">
            {publicados.map((c) => (
              <Link
                key={c.id}
                href={`/conteudo/${c.id}`}
                className="flex items-center justify-between gap-2 rounded-xl bg-mystic-800/60 px-3 py-2 text-sm hover:bg-mystic-800"
              >
                <span className="truncate text-mystic-100">{c.titulo}</span>
                <span className="shrink-0 text-xs text-mystic-400">
                  {fmtData(c.publicadoEm)}
                </span>
              </Link>
            ))}
            {publicados.length === 0 && (
              <p className="text-sm text-mystic-400">Nada publicado ainda.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
