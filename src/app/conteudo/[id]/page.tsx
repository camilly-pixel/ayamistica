import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, listEvents } from "@/lib/store";
import { PIPELINE_LABELS } from "@/lib/types";
import { CORES_STATUS, PROXIMA_ACAO, fmtData, nomeAgente } from "@/lib/ui-helpers";
import { BotaoAvancar } from "@/components/AcoesPipeline";

export const dynamic = "force-dynamic";

export default async function ConteudoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [item, eventos] = await Promise.all([getContent(id), listEvents(id)]);
  if (!item) notFound();
  const acao = PROXIMA_ACAO[item.status];
  const copyEscolhida = item.copies.find((c) => c.polaridade === item.copyEscolhida);

  return (
    <div className="space-y-6">
      <Link href="/pipeline" className="text-sm text-gold-400 hover:underline">
        ← voltar ao pipeline
      </Link>

      <header className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="h-display text-2xl text-moon">{item.titulo}</h1>
            <div className="mt-1 flex flex-wrap gap-2 text-xs text-mystic-400">
              <span className="chip capitalize">{item.formato}</span>
              <span
                className="chip"
                style={{ borderColor: CORES_STATUS[item.status], color: CORES_STATUS[item.status] }}
              >
                {PIPELINE_LABELS[item.status]}
              </span>
              {item.agendadoPara && <span className="chip">📅 {fmtData(item.agendadoPara)}</span>}
            </div>
          </div>
          {acao && <BotaoAvancar contentId={item.id} rotulo={acao.rotulo} />}
        </div>
        <div className="mt-4 rounded-xl bg-mystic-800/60 p-4 text-sm leading-relaxed text-mystic-200">
          <div className="mb-1 text-xs uppercase tracking-widest text-gold-400">
            🌙 Pauta da Aya
          </div>
          {item.pauta}
        </div>
      </header>

      {item.estrategia && (
        <section className="card">
          <h2 className="h-display mb-3 text-xl text-moon">🌒 Estratégia da Selene</h2>
          <dl className="grid gap-3 text-sm md:grid-cols-2">
            {Object.entries(item.estrategia).map(([k, v]) =>
              v ? (
                <div key={k}>
                  <dt className="text-xs uppercase tracking-wide text-mystic-400">{k}</dt>
                  <dd className="text-mystic-200">{String(v)}</dd>
                </div>
              ) : null
            )}
          </dl>
        </section>
      )}

      {item.copies.length > 0 && (
        <section>
          <h2 className="h-display mb-3 text-xl text-moon">
            As duas versões — Yin 🐞 e Yang ☀️
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {item.copies.map((c) => {
              const vencedora = item.copyEscolhida === c.polaridade;
              return (
                <div
                  key={c.polaridade}
                  className={`card ${vencedora ? "border-gold-500/70 shadow-goldglow" : item.copyEscolhida ? "opacity-60" : ""}`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <div className="font-semibold text-mystic-100">
                      {c.polaridade === "yin" ? "🐞 Joaninha (Yin)" : "☀️ Ravi (Yang)"}
                    </div>
                    {vencedora && (
                      <span className="chip border-gold-500/70 text-gold-300">✓ escolhida</span>
                    )}
                  </div>
                  <div className="mb-2 font-medium text-gold-300">{c.headline}</div>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-mystic-200">
                    {c.corpo}
                  </div>
                  <div className="mt-3 text-sm font-medium text-mystic-100">{c.cta}</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {c.hashtags.map((h) => (
                      <span key={h} className="text-xs text-mystic-400">{h}</span>
                    ))}
                  </div>
                  {c.racional && (
                    <div className="mt-3 rounded-lg bg-mystic-800/60 p-2.5 text-xs text-mystic-300">
                      <b>Racional:</b> {c.racional}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {item.racionalEscolha && (
            <div className="card mt-3 border-mystic-600 text-sm text-mystic-200">
              <b className="text-gold-300">Por que a Selene escolheu:</b>{" "}
              {item.racionalEscolha}
            </div>
          )}
        </section>
      )}

      {item.design && (
        <section className="card">
          <h2 className="h-display mb-3 text-xl text-moon">🎨 Design da Íris</h2>
          <p className="mb-3 text-sm italic text-mystic-200">“{item.design.conceito}”</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="mb-1 text-xs uppercase tracking-wide text-mystic-400">Paleta</div>
              <ul className="space-y-1 text-sm text-mystic-200">
                {item.design.paleta?.map((p, i) => (
                  <li key={i}>
                    <b>{p.cor}</b> — <span className="text-mystic-300">{p.significado}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 text-xs text-mystic-400">
                <b>Tipografia:</b> {item.design.tipografia}
                <br />
                <b>Layout:</b> {item.design.layout}
              </div>
            </div>
            {item.design.slides && (
              <div>
                <div className="mb-1 text-xs uppercase tracking-wide text-mystic-400">
                  Slides do carrossel
                </div>
                <ol className="space-y-1.5 text-xs text-mystic-200">
                  {item.design.slides.map((s) => (
                    <li key={s.numero} className="rounded-lg bg-mystic-800/60 p-2">
                      <b>Card {s.numero}:</b> {s.texto}
                      <div className="text-mystic-400">visual: {s.visual}</div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
          {item.design.racional && (
            <div className="mt-3 rounded-lg bg-mystic-800/60 p-2.5 text-xs text-mystic-300">
              <b>Racional:</b> {item.design.racional}
            </div>
          )}
        </section>
      )}

      {item.revisao && (
        <section className={`card ${item.revisao.aprovado ? "border-green-700/60" : "border-red-800/60"}`}>
          <h2 className="h-display mb-2 text-xl text-moon">
            {item.revisao.aprovado ? "✅ Aprovado pela Selene" : "↩ Devolvido pela Selene"}
          </h2>
          <p className="text-sm text-mystic-200">{item.revisao.feedback}</p>
        </section>
      )}

      {item.analise && (
        <section className="card">
          <h2 className="h-display mb-3 text-xl text-moon">🔭 Análise do Órion</h2>
          {item.analise.metricas && (
            <div className="mb-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
              {[
                ["Alcance", item.analise.metricas.alcance],
                ["Salvamentos", item.analise.metricas.salvamentos],
                ["Compartilh.", item.analise.metricas.compartilhamentos],
                ["Novos seguidores", item.analise.metricas.novosSeguidores],
              ].map(([rotulo, valor]) => (
                <div key={rotulo as string} className="rounded-xl bg-mystic-800/60 p-3">
                  <div className="h-display text-xl text-gold-300">
                    {Number(valor).toLocaleString("pt-BR")}
                  </div>
                  <div className="text-[11px] text-mystic-400">{rotulo}</div>
                </div>
              ))}
            </div>
          )}
          <p className="text-sm text-mystic-200">{item.analise.resumo}</p>
          {item.analise.insights && (
            <ul className="mt-3 space-y-1 text-sm text-mystic-300">
              {item.analise.insights.map((i, n) => (
                <li key={n}>✦ {i}</li>
              ))}
            </ul>
          )}
          {item.analise.proximosPassos && (
            <>
              <div className="mt-3 text-xs uppercase tracking-wide text-gold-400">
                Próximos passos (Selene + Órion)
              </div>
              <ul className="mt-1 space-y-1 text-sm text-mystic-200">
                {item.analise.proximosPassos.map((p, n) => (
                  <li key={n}>→ {p}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {/* Histórico de decisões */}
      <section className="card">
        <h2 className="h-display mb-3 text-xl text-moon">Histórico de decisões</h2>
        <ol className="relative space-y-4 border-l border-mystic-700 pl-5">
          {eventos.map((ev) => (
            <li key={ev.id} className="relative">
              <span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full bg-gold-500" />
              <div className="text-xs text-mystic-400">
                {fmtData(ev.criadoEm)} · {nomeAgente(ev.agente)}
              </div>
              <div className="text-sm font-medium text-mystic-100">{ev.decisao}</div>
              {ev.racional && (
                <div className="mt-0.5 text-xs leading-relaxed text-mystic-300">
                  {ev.racional}
                </div>
              )}
            </li>
          ))}
          {eventos.length === 0 && (
            <li className="text-sm text-mystic-400">Sem eventos ainda.</li>
          )}
        </ol>
      </section>
    </div>
  );
}
