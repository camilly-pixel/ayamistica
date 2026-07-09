/**
 * Camada de publicação no Instagram — plugável.
 * - MockPublisher (padrão): simula agendamento/publicação e métricas.
 * - GraphApiPublisher: esqueleto pronto para a Instagram Graph API
 *   (ativa automaticamente quando INSTAGRAM_ACCESS_TOKEN estiver definido).
 */

import { PostMetrics } from "../types";

export interface ResultadoPublicacao {
  ok: boolean;
  idExterno?: string;
  detalhe: string;
}

export interface InstagramPublisher {
  nome: string;
  agendar(post: { legenda: string; quando: string }): Promise<ResultadoPublicacao>;
  publicar(post: { legenda: string }): Promise<ResultadoPublicacao>;
  coletarMetricas(idExterno: string): Promise<PostMetrics | null>;
}

class MockPublisher implements InstagramPublisher {
  nome = "mock";
  async agendar(post: { legenda: string; quando: string }) {
    return {
      ok: true,
      idExterno: `mock_${Date.now()}`,
      detalhe: `Agendado (simulação) para ${post.quando}. Conecte a Instagram Graph API para agendamento real.`,
    };
  }
  async publicar() {
    return {
      ok: true,
      idExterno: `mock_${Date.now()}`,
      detalhe: "Publicado (simulação).",
    };
  }
  async coletarMetricas(): Promise<PostMetrics> {
    // Métricas plausíveis de conta em crescimento no nicho místico
    const alcance = 1800 + Math.floor(Math.random() * 9000);
    const impressoes = Math.floor(alcance * (1.15 + Math.random() * 0.4));
    const curtidas = Math.floor(alcance * (0.06 + Math.random() * 0.06));
    const comentarios = Math.floor(curtidas * (0.05 + Math.random() * 0.12));
    const salvamentos = Math.floor(alcance * (0.02 + Math.random() * 0.05));
    const compartilhamentos = Math.floor(alcance * (0.008 + Math.random() * 0.03));
    const novosSeguidores = Math.floor(alcance * (0.01 + Math.random() * 0.025));
    return {
      alcance,
      impressoes,
      curtidas,
      comentarios,
      salvamentos,
      compartilhamentos,
      novosSeguidores,
      taxaEngajamento:
        Math.round(((curtidas + comentarios + salvamentos + compartilhamentos) / alcance) * 10000) / 100,
    };
  }
}

class GraphApiPublisher implements InstagramPublisher {
  nome = "instagram_graph_api";
  private token = process.env.INSTAGRAM_ACCESS_TOKEN!;
  private igId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID!;
  private base = "https://graph.facebook.com/v21.0";

  async agendar(post: { legenda: string; quando: string }) {
    // A Graph API não agenda nativamente posts de feed via container — o
    // padrão é criar o container e publicar no horário via cron/rota
    // /api/cron/publicar. Aqui criamos o container e devolvemos o id.
    const res = await fetch(`${this.base}/${this.igId}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption: post.legenda, access_token: this.token }),
    });
    const json = await res.json();
    if (!res.ok) return { ok: false, detalhe: JSON.stringify(json) };
    return {
      ok: true,
      idExterno: json.id,
      detalhe: `Container criado (${json.id}); publicação no horário via cron.`,
    };
  }

  async publicar(post: { legenda: string }) {
    const criado = await this.agendar({ legenda: post.legenda, quando: "agora" });
    if (!criado.ok || !criado.idExterno) return criado;
    const res = await fetch(`${this.base}/${this.igId}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creation_id: criado.idExterno, access_token: this.token }),
    });
    const json = await res.json();
    if (!res.ok) return { ok: false, detalhe: JSON.stringify(json) };
    return { ok: true, idExterno: json.id, detalhe: "Publicado via Graph API." };
  }

  async coletarMetricas(idExterno: string): Promise<PostMetrics | null> {
    const res = await fetch(
      `${this.base}/${idExterno}/insights?metric=reach,impressions,likes,comments,saved,shares,follows&access_token=${this.token}`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const get = (m: string) =>
      json.data?.find((d: { name: string }) => d.name === m)?.values?.[0]?.value ?? 0;
    const alcance = get("reach");
    const curtidas = get("likes");
    const comentarios = get("comments");
    const salvamentos = get("saved");
    const compartilhamentos = get("shares");
    return {
      alcance,
      impressoes: get("impressions"),
      curtidas,
      comentarios,
      salvamentos,
      compartilhamentos,
      novosSeguidores: get("follows"),
      taxaEngajamento: alcance
        ? Math.round(((curtidas + comentarios + salvamentos + compartilhamentos) / alcance) * 10000) / 100
        : 0,
    };
  }
}

export function getPublisher(): InstagramPublisher {
  if (
    process.env.INSTAGRAM_ACCESS_TOKEN &&
    process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID
  ) {
    return new GraphApiPublisher();
  }
  return new MockPublisher();
}
