import Link from "next/link";
import { listContents } from "@/lib/store";
import { PIPELINE_LABELS, PIPELINE_ORDER } from "@/lib/types";
import { CORES_STATUS, PROXIMA_ACAO, nomeAgente } from "@/lib/ui-helpers";
import { BotaoCicloCompleto, BotaoNovaPauta } from "@/components/AcoesPipeline";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const contents = await listContents();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h-display text-3xl text-moon">Pipeline de Conteúdo</h1>
          <p className="text-sm text-mystic-400">
            Kanban do fluxo: pauta → estratégia → copy → escolha → design →
            revisão → aprovado → agendado → publicado → analisado
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotaoNovaPauta />
          <BotaoCicloCompleto />
        </div>
      </header>

      <div className="overflow-x-auto pb-4">
        <div className="flex min-w-max gap-3">
          {PIPELINE_ORDER.map((status) => {
            const itens = contents.filter((c) => c.status === status);
            return (
              <div key={status} className="w-60 shrink-0">
                <div
                  className="mb-2 rounded-lg border-l-4 bg-mystic-900/80 px-3 py-2 text-sm font-semibold"
                  style={{ borderLeftColor: CORES_STATUS[status] }}
                >
                  {PIPELINE_LABELS[status]}
                  <span className="ml-2 text-xs font-normal text-mystic-400">
                    {itens.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {itens.map((c) => {
                    const acao = PROXIMA_ACAO[c.status];
                    return (
                      <Link
                        key={c.id}
                        href={`/conteudo/${c.id}`}
                        className="card block !p-3 transition hover:border-gold-500/60"
                      >
                        <div className="text-sm font-medium leading-snug text-mystic-100">
                          {c.titulo}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          <span className="chip !text-[10px] capitalize">{c.formato}</span>
                          {c.copyEscolhida && (
                            <span className="chip !text-[10px]">
                              copy: {c.copyEscolhida}
                            </span>
                          )}
                        </div>
                        {acao && (
                          <div className="mt-1.5 text-[11px] text-mystic-400">
                            próximo: {nomeAgente(acao.agente)}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                  {itens.length === 0 && (
                    <div className="rounded-xl border border-dashed border-mystic-800 p-3 text-center text-[11px] text-mystic-600">
                      vazio
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
