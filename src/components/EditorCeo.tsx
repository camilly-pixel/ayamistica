"use client";

import { useState } from "react";
import { CeoContexto } from "@/lib/agents/ceo-contexto";

export function EditorCeo({ inicial }: { inicial: CeoContexto }) {
  const [perfil, setPerfil] = useState<CeoContexto>(inicial);
  const [salvando, setSalvando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function setSecao(i: number, campo: "titulo" | "conteudo", valor: string) {
    setPerfil((p) => {
      const secoes = [...p.secoes];
      secoes[i] = { ...secoes[i], [campo]: valor };
      return { ...p, secoes };
    });
  }

  function addSecao() {
    setPerfil((p) => ({
      ...p,
      secoes: [
        ...p.secoes,
        { chave: `secao_${p.secoes.length + 1}`, titulo: "Nova seção", conteudo: "" },
      ],
    }));
  }

  function removeSecao(i: number) {
    setPerfil((p) => ({ ...p, secoes: p.secoes.filter((_, j) => j !== i) }));
  }

  async function salvar() {
    setSalvando(true);
    setMsg(null);
    try {
      const res = await fetch("/api/ceo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(perfil),
      });
      setMsg(res.ok ? "✓ Perfil salvo — a Aya passa a usar este contexto." : "Erro ao salvar.");
    } catch {
      setMsg("Erro de conexão.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block text-mystic-300">Nome</span>
            <input
              className="w-full"
              value={perfil.nome}
              onChange={(e) => setPerfil({ ...perfil, nome: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-mystic-300">Título</span>
            <input
              className="w-full"
              value={perfil.titulo}
              onChange={(e) => setPerfil({ ...perfil, titulo: e.target.value })}
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-mystic-300">Resumo (quem é ela em 2 linhas)</span>
          <textarea
            className="w-full"
            rows={2}
            value={perfil.resumo}
            onChange={(e) => setPerfil({ ...perfil, resumo: e.target.value })}
          />
        </label>
      </div>

      {perfil.secoes.map((s, i) => (
        <div key={i} className="card space-y-2">
          <div className="flex items-center gap-2">
            <input
              className="flex-1 font-medium"
              value={s.titulo}
              onChange={(e) => setSecao(i, "titulo", e.target.value)}
            />
            <button
              onClick={() => removeSecao(i)}
              className="btn !border-red-900/60 !px-3 text-red-300"
              title="Remover seção"
            >
              ✕
            </button>
          </div>
          <textarea
            className="w-full text-sm leading-relaxed"
            rows={5}
            value={s.conteudo}
            onChange={(e) => setSecao(i, "conteudo", e.target.value)}
          />
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={addSecao} className="btn">
          + Adicionar seção
        </button>
        <button onClick={salvar} disabled={salvando} className="btn-gold">
          {salvando ? "Salvando..." : "💾 Salvar perfil da CEO"}
        </button>
        {msg && <span className="text-sm text-mystic-300">{msg}</span>}
      </div>
    </div>
  );
}
