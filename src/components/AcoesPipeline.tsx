"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function BotaoNovaPauta() {
  const [carregando, setCarregando] = useState(false);
  const [semente, setSemente] = useState("");
  const router = useRouter();

  async function criar() {
    setCarregando(true);
    try {
      await fetch("/api/contents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ semente: semente || undefined }),
      });
      setSemente("");
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        value={semente}
        onChange={(e) => setSemente(e.target.value)}
        placeholder="Semente de tema (opcional) — a Aya decide"
        className="w-72 max-w-full"
      />
      <button onClick={criar} disabled={carregando} className="btn-gold">
        {carregando ? "Aya canalizando..." : "🌙 Nova pauta (Aya)"}
      </button>
    </div>
  );
}

export function BotaoCicloCompleto() {
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function rodar() {
    setCarregando(true);
    try {
      await fetch("/api/run-cycle", { method: "POST" });
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  return (
    <button onClick={rodar} disabled={carregando} className="btn">
      {carregando ? "Squad trabalhando..." : "⚡ Rodar ciclo completo (autônomo)"}
    </button>
  );
}

export function BotaoAvancar({ contentId, rotulo }: { contentId: string; rotulo: string }) {
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function avancar() {
    setCarregando(true);
    try {
      await fetch(`/api/contents/${contentId}/advance`, { method: "POST" });
      router.refresh();
    } finally {
      setCarregando(false);
    }
  }

  return (
    <button onClick={avancar} disabled={carregando} className="btn-gold">
      {carregando ? "Executando..." : rotulo}
    </button>
  );
}
