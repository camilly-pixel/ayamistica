import Link from "next/link";
import { getGoal, listContents, serieSeguidores } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function MetricasPage() {
  const [goal, contents, serie] = await Promise.all([
    getGoal(),
    listContents(),
    serieSeguidores(),
  ]);

  const analisados = contents.filter((c) => c.analise?.metricas);
  const totais = analisados.reduce(
    (acc, c) => {
      const m = c.analise!.metricas!;
      acc.alcance += m.alcance;
      acc.salvamentos += m.salvamentos;
      acc.compartilhamentos += m.compartilhamentos;
      acc.comentarios += m.comentarios;
      acc.seguidores += m.novosSeguidores;
      return acc;
    },
    { alcance: 0, salvamentos: 0, compartilhamentos: 0, comentarios: 0, seguidores: 0 }
  );

  const progresso = Math.min(
    100,
    Math.round((goal.seguidoresAtuais / goal.alvoSeguidores) * 100)
  );
  const diasRestantes = Math.max(
    0,
    Math.ceil((new Date(goal.prazo).getTime() - Date.now()) / 864e5)
  );
  const maxSerie = Math.max(...serie.map((s) => s.seguidores), 1);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="h-display text-3xl text-moon">Métricas & Metas</h1>
        <p className="text-sm text-mystic-400">
          Hierarquia de sinais do squad: compartilhamentos &gt; salvamentos &gt;
          comentários &gt; retenção &gt; likes.
        </p>
      </header>

      {/* Meta escalável */}
      <section className="card border-gold-500/40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-gold-400">
              Meta atual (escalável: 10k → 50k → ...)
            </div>
            <div className="h-display text-3xl text-moon">
              {goal.seguidoresAtuais.toLocaleString("pt-BR")}{" "}
              <span className="text-mystic-400">/</span>{" "}
              {goal.alvoSeguidores.toLocaleString("pt-BR")}
            </div>
          </div>
          <div className="text-right text-sm">
            <div className="text-mystic-200">{diasRestantes} dias restantes</div>
            <div className="text-mystic-400">
              prazo: {new Date(goal.prazo).toLocaleDateString("pt-BR")}
            </div>
          </div>
        </div>
        <div className="mt-3 h-4 overflow-hidden rounded-full bg-mystic-800">
          <div
            className="h-full bg-gradient-to-r from-mystic-500 to-gold-400"
            style={{ width: `${Math.max(progresso, 2)}%` }}
          />
        </div>
        <div className="mt-1 text-xs text-mystic-400">{progresso}% concluído</div>
      </section>

      {/* Totais */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Alcance total", totais.alcance],
          ["Salvamentos", totais.salvamentos],
          ["Compartilhamentos", totais.compartilhamentos],
          ["Comentários", totais.comentarios],
          ["Seguidores ganhos", totais.seguidores],
        ].map(([rotulo, valor]) => (
          <div key={rotulo as string} className="card !p-4 text-center">
            <div className="h-display text-2xl text-gold-300">
              {Number(valor).toLocaleString("pt-BR")}
            </div>
            <div className="text-xs text-mystic-400">{rotulo}</div>
          </div>
        ))}
      </section>

      {/* Curva de seguidores */}
      <section className="card">
        <h2 className="h-display mb-3 text-xl text-moon">Curva de seguidores</h2>
        {serie.length <= 1 ? (
          <p className="text-sm text-mystic-400">
            A curva aparece conforme os posts são analisados pelo Órion.
          </p>
        ) : (
          <div className="flex h-40 items-end gap-1">
            {serie.slice(-30).map((s) => (
              <div
                key={s.dia}
                className="group relative flex-1 rounded-t bg-gradient-to-t from-mystic-600 to-gold-500/70"
                style={{ height: `${Math.max((s.seguidores / maxSerie) * 100, 3)}%` }}
                title={`${s.dia}: ${s.seguidores.toLocaleString("pt-BR")}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Por post */}
      <section className="card overflow-x-auto">
        <h2 className="h-display mb-3 text-xl text-moon">Desempenho por post</h2>
        {analisados.length === 0 ? (
          <p className="text-sm text-mystic-400">
            Nenhum post analisado ainda — rode o pipeline até o Órion coletar métricas.
          </p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-mystic-400">
              <tr>
                <th className="pb-2 pr-3">Post</th>
                <th className="pb-2 pr-3">Alcance</th>
                <th className="pb-2 pr-3">Salvos</th>
                <th className="pb-2 pr-3">Compart.</th>
                <th className="pb-2 pr-3">Coment.</th>
                <th className="pb-2 pr-3">Engaj.</th>
                <th className="pb-2">+Seg.</th>
              </tr>
            </thead>
            <tbody className="text-mystic-200">
              {analisados.map((c) => {
                const m = c.analise!.metricas!;
                return (
                  <tr key={c.id} className="border-t border-mystic-800">
                    <td className="max-w-[260px] truncate py-2 pr-3">
                      <Link href={`/conteudo/${c.id}`} className="hover:text-gold-300">
                        {c.titulo}
                      </Link>
                    </td>
                    <td className="py-2 pr-3">{m.alcance.toLocaleString("pt-BR")}</td>
                    <td className="py-2 pr-3">{m.salvamentos.toLocaleString("pt-BR")}</td>
                    <td className="py-2 pr-3">{m.compartilhamentos.toLocaleString("pt-BR")}</td>
                    <td className="py-2 pr-3">{m.comentarios.toLocaleString("pt-BR")}</td>
                    <td className="py-2 pr-3">{m.taxaEngajamento}%</td>
                    <td className="py-2 text-gold-300">+{m.novosSeguidores}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
