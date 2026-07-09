import Link from "next/link";
import { AGENTS } from "@/lib/agents/definitions";
import { getGoal, listContents } from "@/lib/store";
import { PIPELINE_LABELS } from "@/lib/types";
import { llmConfigurado } from "@/lib/anthropic";
import { supabaseConfigurado } from "@/lib/supabase";
import { BotaoCicloCompleto, BotaoNovaPauta } from "@/components/AcoesPipeline";
import { CORES_STATUS, PROXIMA_ACAO, nomeAgente } from "@/lib/ui-helpers";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [goal, contents] = await Promise.all([getGoal(), listContents()]);
  const progresso = Math.min(
    100,
    Math.round((goal.seguidoresAtuais / goal.alvoSeguidores) * 100)
  );
  const diasRestantes = Math.max(
    0,
    Math.ceil((new Date(goal.prazo).getTime() - Date.now()) / 864e5)
  );
  const ritmoNecessario = diasRestantes
    ? Math.ceil((goal.alvoSeguidores - goal.seguidoresAtuais) / diasRestantes)
    : 0;
  const emAndamento = contents.filter((c) => c.status !== "analisado");

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-display text-3xl text-moon">Dashboard do Squad</h1>
          <p className="text-sm text-mystic-400">
            {llmConfigurado()
              ? "Agentes conectados ao Claude ✓"
              : "⚠ Modo simulação — configure ANTHROPIC_API_KEY para agentes reais"}
            {" · "}
            {supabaseConfigurado()
              ? "Supabase conectado ✓"
              : "⚠ Modo demo — configure o Supabase para persistência"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotaoNovaPauta />
          <BotaoCicloCompleto />
        </div>
      </header>

      {/* Meta */}
      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-gold-400">
              Meta ativa
            </div>
            <div className="h-display text-2xl">
              {goal.seguidoresAtuais.toLocaleString("pt-BR")} /{" "}
              {goal.alvoSeguidores.toLocaleString("pt-BR")} seguidores
            </div>
          </div>
          <div className="text-right text-sm text-mystic-300">
            <div>{diasRestantes} dias restantes</div>
            <div className="text-mystic-400">
              ritmo necessário: ~{ritmoNecessario.toLocaleString("pt-BR")}/dia
            </div>
          </div>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-mystic-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-mystic-500 to-gold-400"
            style={{ width: `${Math.max(progresso, 2)}%` }}
          />
        </div>
        <div className="mt-1 text-xs text-mystic-400">
          {progresso}% da meta · ao atingir 10k a próxima meta (50k) é ativada
        </div>
      </section>

      {/* Squad resumo */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="h-display text-xl text-moon">O Squad</h2>
          <Link href="/squad" className="text-sm text-gold-400 hover:underline">
            ver organograma completo →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {AGENTS.map((a) => (
            <Link
              key={a.slug}
              href={`/squad/${a.slug}`}
              className="card !p-3 text-center transition hover:border-gold-500/60"
            >
              <div className="text-3xl">{a.emoji}</div>
              <div className="mt-1 font-medium" style={{ color: a.cor }}>
                {a.nome}
              </div>
              <div className="text-[11px] leading-tight text-mystic-400">
                {a.cargo}
              </div>
              <div className="mt-2 flex justify-center gap-1">
                <span className="chip !px-1.5 !text-[10px]">
                  {a.personalidade.disc.dominante}
                </span>
                <span className="chip !px-1.5 !text-[10px]">
                  {a.personalidade.eneagrama.tipo}w{a.personalidade.eneagrama.asa}
                </span>
                <span className="chip !px-1.5 !text-[10px]">
                  {a.personalidade.mbti.codigo}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Pipeline snapshot */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="h-display text-xl text-moon">
            Em produção ({emAndamento.length})
          </h2>
          <Link href="/pipeline" className="text-sm text-gold-400 hover:underline">
            ver kanban completo →
          </Link>
        </div>
        {emAndamento.length === 0 ? (
          <div className="card text-sm text-mystic-400">
            Nenhum conteúdo em produção. Clique em{" "}
            <span className="text-gold-400">🌙 Nova pauta</span> para a Aya
            canalizar o tema do dia, ou rode o ciclo completo autônomo.
          </div>
        ) : (
          <div className="space-y-2">
            {emAndamento.slice(0, 6).map((c) => {
              const acao = PROXIMA_ACAO[c.status];
              return (
                <Link
                  key={c.id}
                  href={`/conteudo/${c.id}`}
                  className="card flex flex-wrap items-center justify-between gap-3 !py-3 transition hover:border-gold-500/60"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-mystic-100">
                      {c.titulo}
                    </div>
                    <div className="text-xs text-mystic-400">
                      {acao ? `Próximo: ${nomeAgente(acao.agente)}` : "Concluído"}
                    </div>
                  </div>
                  <span
                    className="chip"
                    style={{ borderColor: CORES_STATUS[c.status], color: CORES_STATUS[c.status] }}
                  >
                    {PIPELINE_LABELS[c.status]}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
