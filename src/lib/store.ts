// ═══════════════════════════════════════════════════════════════════════
// Camada de dados: usa Supabase quando configurado; senão, MODO DEMO com
// store em memória (persiste durante a sessão do servidor) — assim o portal
// funciona de ponta a ponta antes mesmo de conectar o banco.
// ═══════════════════════════════════════════════════════════════════════

import { getSupabase } from "./supabase";
import {
  ContentItem,
  CopyVersion,
  Goal,
  PipelineEvent,
  PipelineStatus,
  PostMetrics,
} from "./types";
import { CEO_CONTEXTO_PADRAO, CeoContexto } from "./agents/ceo-contexto";

interface DemoDb {
  contents: ContentItem[];
  events: PipelineEvent[];
  goal: Goal;
  ceo: CeoContexto;
  accountSeries: { dia: string; seguidores: number }[];
}

const g = globalThis as unknown as { __ayaDemoDb?: DemoDb };

function demoDb(): DemoDb {
  if (!g.__ayaDemoDb) {
    const hoje = new Date();
    const prazo = new Date(hoje.getTime() + 30 * 864e5);
    g.__ayaDemoDb = {
      contents: [],
      events: [],
      goal: {
        id: "goal-demo",
        alvoSeguidores: 10000,
        seguidoresAtuais: 0,
        inicio: hoje.toISOString().slice(0, 10),
        prazo: prazo.toISOString().slice(0, 10),
        status: "ativa",
      },
      ceo: CEO_CONTEXTO_PADRAO,
      accountSeries: [
        { dia: hoje.toISOString().slice(0, 10), seguidores: 0 },
      ],
    };
  }
  return g.__ayaDemoDb;
}

const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

// ── Mapeamento linha ↔ ContentItem ───────────────────────────────────────
/* eslint-disable @typescript-eslint/no-explicit-any */
function rowToContent(row: any, copies: any[] = []): ContentItem {
  return {
    id: row.id,
    titulo: row.titulo,
    pauta: row.pauta,
    status: row.status,
    formato: row.formato,
    estrategia: row.estrategia,
    copies: copies.map((c) => ({
      id: c.id,
      autor: c.autor,
      polaridade: c.polaridade,
      headline: c.headline,
      corpo: c.corpo,
      cta: c.cta,
      hashtags: c.hashtags ?? [],
      racional: c.racional,
    })),
    copyEscolhida: row.copy_escolhida,
    racionalEscolha: row.racional_escolha,
    design: row.design,
    revisao: row.revisao,
    agendadoPara: row.agendado_para,
    publicadoEm: row.publicado_em,
    analise: row.analise,
    criadoEm: row.created_at,
  };
}

// ── Conteúdos ────────────────────────────────────────────────────────────
export async function listContents(): Promise<ContentItem[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb().contents].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  const { data: rows } = await sb
    .from("contents")
    .select("*")
    .order("created_at", { ascending: false });
  if (!rows) return [];
  const { data: copies } = await sb.from("copies").select("*");
  return rows.map((r) =>
    rowToContent(r, (copies ?? []).filter((c) => c.content_id === r.id))
  );
}

export async function getContent(id: string): Promise<ContentItem | null> {
  const sb = getSupabase();
  if (!sb) return demoDb().contents.find((c) => c.id === id) ?? null;
  const { data: row } = await sb.from("contents").select("*").eq("id", id).single();
  if (!row) return null;
  const { data: copies } = await sb.from("copies").select("*").eq("content_id", id);
  return rowToContent(row, copies ?? []);
}

export async function createContent(input: {
  titulo: string;
  pauta: string;
  formato: ContentItem["formato"];
}): Promise<ContentItem> {
  const sb = getSupabase();
  if (!sb) {
    const item: ContentItem = {
      id: uid(),
      titulo: input.titulo,
      pauta: input.pauta,
      formato: input.formato,
      status: "pauta",
      estrategia: null,
      copies: [],
      copyEscolhida: null,
      racionalEscolha: null,
      design: null,
      revisao: null,
      agendadoPara: null,
      publicadoEm: null,
      analise: null,
      criadoEm: new Date().toISOString(),
    };
    demoDb().contents.push(item);
    return item;
  }
  const { data, error } = await sb
    .from("contents")
    .insert({ titulo: input.titulo, pauta: input.pauta, formato: input.formato })
    .select()
    .single();
  if (error) throw error;
  return rowToContent(data);
}

export async function updateContent(
  id: string,
  patch: Partial<{
    status: PipelineStatus;
    estrategia: ContentItem["estrategia"];
    copyEscolhida: "yin" | "yang" | null;
    racionalEscolha: string | null;
    design: ContentItem["design"];
    revisao: ContentItem["revisao"];
    agendadoPara: string | null;
    publicadoEm: string | null;
    analise: ContentItem["analise"];
    formato: ContentItem["formato"];
  }>
): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    const item = demoDb().contents.find((c) => c.id === id);
    if (item) Object.assign(item, patch);
    return;
  }
  const row: Record<string, unknown> = {};
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.estrategia !== undefined) row.estrategia = patch.estrategia;
  if (patch.copyEscolhida !== undefined) row.copy_escolhida = patch.copyEscolhida;
  if (patch.racionalEscolha !== undefined) row.racional_escolha = patch.racionalEscolha;
  if (patch.design !== undefined) row.design = patch.design;
  if (patch.revisao !== undefined) row.revisao = patch.revisao;
  if (patch.agendadoPara !== undefined) row.agendado_para = patch.agendadoPara;
  if (patch.publicadoEm !== undefined) row.publicado_em = patch.publicadoEm;
  if (patch.analise !== undefined) row.analise = patch.analise;
  if (patch.formato !== undefined) row.formato = patch.formato;
  row.updated_at = new Date().toISOString();
  await sb.from("contents").update(row).eq("id", id);
}

export async function addCopy(contentId: string, copy: CopyVersion): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    const item = demoDb().contents.find((c) => c.id === contentId);
    if (item) item.copies.push({ ...copy, id: uid() });
    return;
  }
  await sb.from("copies").insert({
    content_id: contentId,
    autor: copy.autor,
    polaridade: copy.polaridade,
    headline: copy.headline,
    corpo: copy.corpo,
    cta: copy.cta,
    hashtags: copy.hashtags,
    racional: copy.racional,
  });
}

// ── Eventos do pipeline (histórico de decisões) ──────────────────────────
export async function addEvent(ev: Omit<PipelineEvent, "id" | "criadoEm">): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb().events.push({ ...ev, id: uid(), criadoEm: new Date().toISOString() });
    return;
  }
  await sb.from("pipeline_events").insert({
    content_id: ev.content_id,
    agente: ev.agente,
    de: ev.de,
    para: ev.para,
    decisao: ev.decisao,
    racional: ev.racional,
  });
}

export async function listEvents(contentId?: string): Promise<PipelineEvent[]> {
  const sb = getSupabase();
  if (!sb) {
    const evs = demoDb().events.filter(
      (e) => !contentId || e.content_id === contentId
    );
    return evs.sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
  }
  let q = sb.from("pipeline_events").select("*").order("created_at", { ascending: true });
  if (contentId) q = q.eq("content_id", contentId);
  const { data } = await q;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    content_id: r.content_id,
    agente: r.agente,
    de: r.de,
    para: r.para,
    decisao: r.decisao,
    racional: r.racional,
    criadoEm: r.created_at,
  }));
}

// ── Métricas & metas ─────────────────────────────────────────────────────
export async function savePostMetrics(contentId: string, m: PostMetrics): Promise<void> {
  const sb = getSupabase();
  if (!sb) return; // no demo, as métricas vivem dentro de content.analise
  await sb.from("post_metrics").insert({
    content_id: contentId,
    alcance: m.alcance,
    impressoes: m.impressoes,
    curtidas: m.curtidas,
    comentarios: m.comentarios,
    salvamentos: m.salvamentos,
    compartilhamentos: m.compartilhamentos,
    novos_seguidores: m.novosSeguidores,
    taxa_engajamento: m.taxaEngajamento,
  });
}

export async function getGoal(): Promise<Goal> {
  const sb = getSupabase();
  if (!sb) return demoDb().goal;
  const { data } = await sb
    .from("goals")
    .select("*")
    .eq("status", "ativa")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const seguidores = await seguidoresAtuais();
  if (!data) {
    return {
      id: "sem-meta",
      alvoSeguidores: 10000,
      seguidoresAtuais: seguidores,
      inicio: new Date().toISOString().slice(0, 10),
      prazo: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
      status: "ativa",
    };
  }
  return {
    id: data.id,
    alvoSeguidores: data.alvo_seguidores,
    seguidoresAtuais: seguidores,
    inicio: data.inicio,
    prazo: data.prazo,
    status: data.status,
  };
}

export async function seguidoresAtuais(): Promise<number> {
  const sb = getSupabase();
  if (!sb) {
    const serie = demoDb().accountSeries;
    return serie[serie.length - 1]?.seguidores ?? 0;
  }
  const { data } = await sb
    .from("account_metrics")
    .select("seguidores")
    .order("dia", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.seguidores ?? 0;
}

export async function registrarSeguidores(delta: number): Promise<void> {
  const dia = new Date().toISOString().slice(0, 10);
  const sb = getSupabase();
  if (!sb) {
    const serie = demoDb().accountSeries;
    const atual = serie[serie.length - 1]?.seguidores ?? 0;
    const hoje = serie.find((s) => s.dia === dia);
    if (hoje) hoje.seguidores = atual + delta;
    else serie.push({ dia, seguidores: atual + delta });
    demoDb().goal.seguidoresAtuais = atual + delta;
    return;
  }
  const atual = await seguidoresAtuais();
  await sb
    .from("account_metrics")
    .upsert({ dia, seguidores: atual + delta }, { onConflict: "dia" });
}

export async function serieSeguidores(): Promise<{ dia: string; seguidores: number }[]> {
  const sb = getSupabase();
  if (!sb) return demoDb().accountSeries;
  const { data } = await sb
    .from("account_metrics")
    .select("dia, seguidores")
    .order("dia", { ascending: true });
  return data ?? [];
}

// ── Perfil da CEO ────────────────────────────────────────────────────────
export async function getCeoProfile(): Promise<CeoContexto> {
  const sb = getSupabase();
  if (!sb) return demoDb().ceo;
  const { data } = await sb.from("ceo_profile").select("*").eq("id", 1).maybeSingle();
  if (!data) return CEO_CONTEXTO_PADRAO;
  return {
    nome: data.nome,
    titulo: data.titulo ?? CEO_CONTEXTO_PADRAO.titulo,
    resumo: data.resumo ?? CEO_CONTEXTO_PADRAO.resumo,
    secoes: (data.secoes?.length ? data.secoes : CEO_CONTEXTO_PADRAO.secoes),
  };
}

export async function saveCeoProfile(ctx: CeoContexto): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb().ceo = ctx;
    return;
  }
  await sb.from("ceo_profile").upsert({
    id: 1,
    nome: ctx.nome,
    titulo: ctx.titulo,
    resumo: ctx.resumo,
    secoes: ctx.secoes,
    updated_at: new Date().toISOString(),
  });
}
