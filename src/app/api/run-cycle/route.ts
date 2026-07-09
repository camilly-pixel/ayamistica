import { NextRequest, NextResponse } from "next/server";
import { rodarCicloCompleto } from "@/lib/agents/orchestrator";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Suporte a cron da Vercel (que dispara via GET): roda o ciclo do dia.
export async function GET() {
  try {
    const item = await rodarCicloCompleto();
    return NextResponse.json({ content: item });
  } catch (e) {
    return NextResponse.json(
      { erro: e instanceof Error ? e.message : "erro desconhecido" },
      { status: 500 }
    );
  }
}

// Roda o ciclo AUTÔNOMO completo: Aya cria pauta → squad executa até a análise.
// Body opcional: { semente: "tema" }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const item = await rodarCicloCompleto(body?.semente);
    return NextResponse.json({ content: item });
  } catch (e) {
    return NextResponse.json(
      { erro: e instanceof Error ? e.message : "erro desconhecido" },
      { status: 500 }
    );
  }
}
