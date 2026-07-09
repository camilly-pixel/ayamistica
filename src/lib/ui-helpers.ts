import { PipelineStatus } from "./types";
import { AGENT_BY_SLUG } from "./agents/definitions";

/** Qual agente é responsável pela PRÓXIMA ação em cada status */
export const PROXIMA_ACAO: Record<
  PipelineStatus,
  { agente: string; rotulo: string } | null
> = {
  pauta: { agente: "selene", rotulo: "→ Selene: traduzir em estratégia" },
  estrategia: { agente: "joaninha", rotulo: "→ Joaninha + Ravi: escrever copies" },
  copy: { agente: "selene", rotulo: "→ Selene: escolher a melhor copy" },
  escolha_copy: { agente: "iris", rotulo: "→ Íris: criar a peça" },
  design: { agente: "selene", rotulo: "→ Selene: revisão final" },
  revisao: { agente: "luan", rotulo: "→ Luan: agendar publicação" },
  aprovado: { agente: "luan", rotulo: "→ Luan: agendar publicação" },
  agendado: { agente: "luan", rotulo: "→ Luan: publicar agora" },
  publicado: { agente: "orion", rotulo: "→ Órion: coletar métricas e analisar" },
  analisado: null,
};

export function nomeAgente(slug: string): string {
  if (slug === "humano") return "Fundadora (humano)";
  const a = AGENT_BY_SLUG[slug];
  return a ? `${a.emoji} ${a.nome}` : slug;
}

export const CORES_STATUS: Record<PipelineStatus, string> = {
  pauta: "#c9a24b",
  estrategia: "#8a76bf",
  copy: "#d98ba3",
  escolha_copy: "#8a76bf",
  design: "#5fa88f",
  revisao: "#8a76bf",
  aprovado: "#7bc47f",
  agendado: "#6f8fd1",
  publicado: "#e0913d",
  analisado: "#9b7fd4",
};

export function fmtData(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
