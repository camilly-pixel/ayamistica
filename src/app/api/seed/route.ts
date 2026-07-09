import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { AGENTS } from "@/lib/agents/definitions";
import { CEO_CONTEXTO_PADRAO } from "@/lib/agents/ceo-contexto";

export const dynamic = "force-dynamic";

// Sincroniza os agentes definidos no código + perfil da CEO + meta inicial
// para o Supabase. Idempotente — pode rodar quantas vezes quiser.
export async function POST() {
  const sb = getSupabase();
  if (!sb) {
    return NextResponse.json(
      { erro: "Supabase não configurado — o portal está em modo demo." },
      { status: 400 }
    );
  }

  for (const a of AGENTS) {
    await sb.from("agents").upsert(
      {
        slug: a.slug,
        nome: a.nome,
        cargo: a.cargo,
        papel: a.papel,
        emoji: a.emoji,
        arquetipo: a.arquetipo,
        missao: a.missao,
        reporta_para: a.reportaPara,
        cor: a.cor,
        personalidade: a.personalidade,
      },
      { onConflict: "slug" }
    );
  }

  const { data: ceoExiste } = await sb
    .from("ceo_profile")
    .select("id")
    .eq("id", 1)
    .maybeSingle();
  if (!ceoExiste) {
    await sb.from("ceo_profile").insert({
      id: 1,
      nome: CEO_CONTEXTO_PADRAO.nome,
      titulo: CEO_CONTEXTO_PADRAO.titulo,
      resumo: CEO_CONTEXTO_PADRAO.resumo,
      secoes: CEO_CONTEXTO_PADRAO.secoes,
    });
  }

  const { data: metaExiste } = await sb
    .from("goals")
    .select("id")
    .eq("status", "ativa")
    .maybeSingle();
  if (!metaExiste) {
    await sb.from("goals").insert({
      alvo_seguidores: 10000,
      seguidores_iniciais: 0,
      prazo: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
    });
  }

  return NextResponse.json({ ok: true, agentes: AGENTS.length });
}
