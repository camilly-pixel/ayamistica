/**
 * Embeddings para o RAG da base de conhecimento.
 * - Com VOYAGE_API_KEY: usa Voyage AI (voyage-3-lite, 1024 dims — recomendado
 *   pela Anthropic para uso com Claude).
 * - Sem chave: embedding determinístico local (hash de n-gramas) para que o
 *   portal funcione em modo demo sem custo. Troque pela Voyage em produção.
 */

const DIMS = 1024;

export async function gerarEmbedding(texto: string): Promise<number[]> {
  const key = process.env.VOYAGE_API_KEY;
  if (key) {
    const res = await fetch("https://api.voyageai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "voyage-3-lite",
        input: texto.slice(0, 8000),
        input_type: "document",
      }),
    });
    if (!res.ok) throw new Error(`Voyage API: ${res.status} ${await res.text()}`);
    const json = (await res.json()) as { data: { embedding: number[] }[] };
    return json.data[0].embedding;
  }
  return embeddingLocal(texto);
}

/** Fallback determinístico: bag de n-gramas com hashing → vetor normalizado. */
function embeddingLocal(texto: string): number[] {
  const v = new Array<number>(DIMS).fill(0);
  const normalizado = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  const palavras = normalizado.split(/[^a-z0-9]+/).filter((p) => p.length > 2);
  const grams: string[] = [...palavras];
  for (let i = 0; i < palavras.length - 1; i++)
    grams.push(palavras[i] + "_" + palavras[i + 1]);
  for (const g of grams) {
    let h = 2166136261;
    for (let i = 0; i < g.length; i++) {
      h ^= g.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    v[Math.abs(h) % DIMS] += 1;
  }
  const norma = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / norma);
}

/** Divide um documento em chunks de ~1200 caracteres com overlap. */
export function chunkTexto(texto: string, tamanho = 1200, overlap = 150): string[] {
  const chunks: string[] = [];
  const limpo = texto.replace(/\r\n/g, "\n").trim();
  let i = 0;
  while (i < limpo.length) {
    let fim = Math.min(i + tamanho, limpo.length);
    if (fim < limpo.length) {
      const quebra = limpo.lastIndexOf("\n", fim);
      if (quebra > i + tamanho / 2) fim = quebra;
    }
    chunks.push(limpo.slice(i, fim).trim());
    i = fim - overlap;
    if (i < 0) i = 0;
    if (fim >= limpo.length) break;
  }
  return chunks.filter((c) => c.length > 40);
}
