"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function UploadConhecimento() {
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState("referencia");
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();

  async function lerArquivo(f: File) {
    const conteudo = await f.text();
    setTexto(conteudo);
    if (!titulo) setTitulo(f.name.replace(/\.(txt|md)$/i, ""));
  }

  async function enviar() {
    if (!titulo || !texto) {
      setMsg("Preencha título e texto.");
      return;
    }
    setEnviando(true);
    setMsg(null);
    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titulo, tipo, texto }),
      });
      const json = await res.json();
      if (res.ok) {
        setMsg(`✓ Documento indexado em ${json.chunks} trechos.`);
        setTitulo("");
        setTexto("");
        router.refresh();
      } else {
        setMsg(json.erro ?? "Erro ao enviar.");
      }
    } catch {
      setMsg("Erro de conexão.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="card space-y-3">
      <h2 className="h-display text-xl text-moon">Adicionar documento</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-mystic-300">Título</span>
          <input className="w-full" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-mystic-300">Tipo</span>
          <select className="w-full" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="alma">Alma da marca</option>
            <option value="consciencia">Consciência (CSE)</option>
            <option value="copywriting">Livro/PDF de copywriting</option>
            <option value="referencia">Referência</option>
          </select>
        </label>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block text-mystic-300">
          Texto do documento (cole aqui ou envie .txt/.md)
        </span>
        <textarea
          className="w-full font-mono text-xs"
          rows={8}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Cole o conteúdo do documento Alma, capítulos de livros de copy, referências..."
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="btn cursor-pointer">
          📄 Enviar arquivo
          <input
            type="file"
            accept=".txt,.md"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && lerArquivo(e.target.files[0])}
          />
        </label>
        <button onClick={enviar} disabled={enviando} className="btn-gold">
          {enviando ? "Indexando..." : "🔮 Indexar na base (RAG)"}
        </button>
        {msg && <span className="text-sm text-mystic-300">{msg}</span>}
      </div>
    </div>
  );
}
