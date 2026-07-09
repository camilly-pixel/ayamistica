import { NextRequest, NextResponse } from "next/server";
import { avancarPipeline } from "@/lib/agents/orchestrator";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Avança o conteúdo para o próximo estágio do pipeline (o agente responsável executa)
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await avancarPipeline(id);
    return NextResponse.json({ content: item });
  } catch (e) {
    return NextResponse.json(
      { erro: e instanceof Error ? e.message : "erro desconhecido" },
      { status: 500 }
    );
  }
}
