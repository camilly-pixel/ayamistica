import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { chunkTexto, gerarEmbedding } from "@/lib/rag/embed";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET() {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ documentos: [], demo: true });
  const { data } = await sb
    .from("knowledge_documents")
    .select("id, titulo, tipo, descricao, created_at")
    .order("created_at", { ascending: false });
  return NextResponse.json({ documentos: data ?? [] });
}

// Adiciona um documento à base de conhecimento (Alma, livros de copy, referências).
// Body: { titulo, tipo: alma|consciencia|copywriting|referencia, texto }
export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) {
    return NextResponse.json(
      { erro: "Configure o Supabase para usar a base de conhecimento (RAG)." },
      { status: 400 }
    );
  }
  const { titulo, tipo, texto, descricao } = await req.json();
  if (!titulo || !texto) {
    return NextResponse.json({ erro: "titulo e texto são obrigatórios" }, { status: 400 });
  }

  const { data: doc, error } = await sb
    .from("knowledge_documents")
    .insert({ titulo, tipo: tipo ?? "referencia", descricao })
    .select()
    .single();
  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });

  const chunks = chunkTexto(texto);
  for (const c of chunks) {
    const embedding = await gerarEmbedding(c);
    await sb.from("knowledge_chunks").insert({
      document_id: doc.id,
      conteudo: c,
      embedding,
    });
  }
  return NextResponse.json({ ok: true, documento: doc, chunks: chunks.length }, { status: 201 });
}
