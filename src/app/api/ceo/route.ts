import { NextRequest, NextResponse } from "next/server";
import { getCeoProfile, saveCeoProfile } from "@/lib/store";
import { CeoContexto } from "@/lib/agents/ceo-contexto";

export const dynamic = "force-dynamic";

export async function GET() {
  const perfil = await getCeoProfile();
  return NextResponse.json({ perfil });
}

// Salva o contexto de vida da CEO (a fundadora edita pela página /ceo)
export async function PUT(req: NextRequest) {
  const body = (await req.json()) as CeoContexto;
  if (!body?.nome || !Array.isArray(body?.secoes)) {
    return NextResponse.json({ erro: "payload inválido" }, { status: 400 });
  }
  await saveCeoProfile(body);
  return NextResponse.json({ ok: true });
}
