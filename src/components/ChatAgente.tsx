"use client";

import { useState } from "react";

export function ChatAgente({ slug, nome }: { slug: string; nome: string }) {
  const [mensagem, setMensagem] = useState("");
  const [historico, setHistorico] = useState<{ de: string; texto: string }[]>([]);
  const [carregando, setCarregando] = useState(false);

  async function enviar() {
    if (!mensagem.trim() || carregando) return;
    const minha = mensagem.trim();
    setHistorico((h) => [...h, { de: "você", texto: minha }]);
    setMensagem("");
    setCarregando(true);
    try {
      const res = await fetch(`/api/agents/${slug}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensagem: minha }),
      });
      const json = await res.json();
      setHistorico((h) => [
        ...h,
        { de: nome, texto: json.resposta ?? json.erro ?? "(sem resposta)" },
      ]);
    } catch {
      setHistorico((h) => [...h, { de: nome, texto: "(erro de conexão)" }]);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="card">
      <h3 className="h-display mb-2 text-lg text-moon">Conversar com {nome}</h3>
      <div className="mb-3 max-h-72 space-y-2 overflow-y-auto">
        {historico.length === 0 && (
          <p className="text-xs text-mystic-400">
            Fale diretamente com {nome} — a personalidade e a consciência dela(e)
            respondem aqui.
          </p>
        )}
        {historico.map((m, i) => (
          <div
            key={i}
            className={`rounded-xl px-3 py-2 text-sm ${
              m.de === "você"
                ? "ml-8 bg-mystic-700/60 text-mystic-100"
                : "mr-8 bg-mystic-800 text-mystic-200"
            }`}
          >
            <div className="mb-0.5 text-[10px] uppercase tracking-wide text-mystic-400">
              {m.de}
            </div>
            <div className="whitespace-pre-wrap">{m.texto}</div>
          </div>
        ))}
        {carregando && (
          <div className="mr-8 rounded-xl bg-mystic-800 px-3 py-2 text-sm text-mystic-400">
            {nome} está pensando...
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <input
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && enviar()}
          placeholder={`Mensagem para ${nome}...`}
          className="flex-1"
        />
        <button onClick={enviar} disabled={carregando} className="btn-gold">
          Enviar
        </button>
      </div>
    </div>
  );
}
