import { getSupabase } from "../supabase";
import { gerarEmbedding } from "./embed";

export interface TrechoConhecimento {
  conteudo: string;
  similaridade: number;
}

/** Busca semântica na base de conhecimento (retorna [] se Supabase off). */
export async function buscarConhecimento(
  query: string,
  limite = 5
): Promise<TrechoConhecimento[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const embedding = await gerarEmbedding(query);
    const { data, error } = await supabase.rpc("match_knowledge", {
      query_embedding: embedding,
      match_count: limite,
    });
    if (error || !data) return [];
    return (data as { conteudo: string; similaridade: number }[]).map((d) => ({
      conteudo: d.conteudo,
      similaridade: d.similaridade,
    }));
  } catch {
    return [];
  }
}
