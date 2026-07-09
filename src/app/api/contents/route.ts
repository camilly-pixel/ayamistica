import { NextRequest, NextResponse } from "next/server";
import { listContents } from "@/lib/store";
import { criarPauta } from "@/lib/agents/orchestrator";

export const dynamic = "force-dynamic";

export async function GET() {
  const contents = await listContents();
  return NextResponse.json({ contents });
}

// Cria uma nova pauta via Aya (CEO). Body opcional: { semente: "tema sugerido" }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const item = await criarPauta(body?.semente);
    return NextResponse.json({ content: item }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { erro: e instanceof Error ? e.message : "erro desconhecido" },
      { status: 500 }
    );
  }
}
