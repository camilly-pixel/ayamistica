import { getSupabase, supabaseConfigurado } from "@/lib/supabase";
import { UploadConhecimento } from "@/components/UploadConhecimento";

export const dynamic = "force-dynamic";

const ROTULOS: Record<string, string> = {
  alma: "🕯 Alma da marca",
  consciencia: "🧠 Consciência (CSE)",
  copywriting: "✍️ Copywriting",
  referencia: "📎 Referência",
};

export default async function ConhecimentoPage() {
  let documentos: { id: string; titulo: string; tipo: string; created_at: string }[] = [];
  const sb = getSupabase();
  if (sb) {
    const { data } = await sb
      .from("knowledge_documents")
      .select("id, titulo, tipo, created_at")
      .order("created_at", { ascending: false });
    documentos = data ?? [];
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="h-display text-3xl text-moon">Base de Conhecimento</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-mystic-400">
          Tudo que for indexado aqui vira memória consultável dos agentes (RAG):
          o documento <b className="text-gold-400">Alma</b> da marca, livros e
          PDFs de copywriting, referências de outras contas e a consciência CSE.
          Antes de cada tarefa, os agentes buscam os trechos mais relevantes.
        </p>
        {!supabaseConfigurado() && (
          <div className="card mt-3 border-yellow-700/50 text-sm text-yellow-200/90">
            ⚠ A base de conhecimento requer o Supabase configurado (veja o
            README). Em modo demo, os agentes usam apenas a consciência embutida
            no código — que já inclui a essência do CSE v3.8.
          </div>
        )}
      </header>

      <UploadConhecimento />

      <section>
        <h2 className="h-display mb-3 text-xl text-moon">
          Documentos indexados ({documentos.length})
        </h2>
        <div className="space-y-2">
          {documentos.map((d) => (
            <div
              key={d.id}
              className="card flex items-center justify-between gap-3 !py-3"
            >
              <div>
                <div className="font-medium text-mystic-100">{d.titulo}</div>
                <div className="text-xs text-mystic-400">
                  {ROTULOS[d.tipo] ?? d.tipo} ·{" "}
                  {new Date(d.created_at).toLocaleDateString("pt-BR")}
                </div>
              </div>
            </div>
          ))}
          {documentos.length === 0 && (
            <p className="text-sm text-mystic-400">
              Nenhum documento ainda. Comece indexando o documento Alma e os
              livros de copywriting.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
