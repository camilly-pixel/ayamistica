import { NextRequest, NextResponse } from "next/server";
import { AGENT_BY_SLUG } from "@/lib/agents/definitions";
import { llmConfigurado, runAgent } from "@/lib/anthropic";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Converse diretamente com qualquer agente do squad.
// Body: { mensagem: "..." }
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const agent = AGENT_BY_SLUG[slug];
  if (!agent) return NextResponse.json({ erro: "agente não existe" }, { status: 404 });

  const { mensagem } = await req.json();
  if (!mensagem) return NextResponse.json({ erro: "mensagem obrigatória" }, { status: 400 });

  if (!llmConfigurado()) {
    return NextResponse.json({
      resposta: `[modo simulação] ${agent.nome} responderia aqui com a personalidade ${agent.personalidade.mbti.codigo} / Eneagrama ${agent.personalidade.eneagrama.tipo}w${agent.personalidade.eneagrama.asa} dela. Configure ANTHROPIC_API_KEY para conversar de verdade.`,
      simulado: true,
    });
  }

  const resposta = await runAgent(slug, mensagem, { ragQuery: mensagem });
  return NextResponse.json({ resposta, simulado: false });
}
