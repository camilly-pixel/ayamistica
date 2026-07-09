import Anthropic from "@anthropic-ai/sdk";
import { AGENT_BY_SLUG } from "./agents/definitions";
import { buscarConhecimento } from "./rag/search";

const MODEL = process.env.AGENT_MODEL || "claude-sonnet-5";

let client: Anthropic | null | undefined;
function getClient(): Anthropic | null {
  if (client !== undefined) return client;
  const key = process.env.ANTHROPIC_API_KEY;
  client = key ? new Anthropic({ apiKey: key }) : null;
  return client;
}

export const llmConfigurado = () => Boolean(process.env.ANTHROPIC_API_KEY);

/**
 * Executa um agente do squad: system prompt do papel + contexto RAG da base
 * de conhecimento + tarefa. Retorna texto. Lança erro se o LLM não estiver
 * configurado (o orquestrador decide usar simulação nesse caso).
 */
export async function runAgent(
  slug: string,
  tarefa: string,
  opts: { maxTokens?: number; ragQuery?: string } = {}
): Promise<string> {
  const anthropic = getClient();
  const agent = AGENT_BY_SLUG[slug];
  if (!agent) throw new Error(`Agente desconhecido: ${slug}`);
  if (!anthropic) throw new Error("ANTHROPIC_API_KEY não configurada");

  let contextoRag = "";
  if (opts.ragQuery) {
    const trechos = await buscarConhecimento(opts.ragQuery, 4);
    if (trechos.length > 0) {
      contextoRag =
        "\n\n## TRECHOS RELEVANTES DA BASE DE CONHECIMENTO\n" +
        trechos.map((t, i) => `[${i + 1}] ${t.conteudo}`).join("\n---\n");
    }
  }

  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 2048,
    system: agent.systemPrompt,
    messages: [{ role: "user", content: tarefa + contextoRag }],
  });

  const bloco = msg.content.find((c) => c.type === "text");
  return bloco && bloco.type === "text" ? bloco.text : "";
}

/** Extrai JSON de uma resposta de agente (tolerante a cercas de código). */
export function parseJson<T>(texto: string): T {
  const limpo = texto
    .replace(/^```(?:json)?\s*/im, "")
    .replace(/```\s*$/m, "")
    .trim();
  const inicio = limpo.indexOf("{");
  const fim = limpo.lastIndexOf("}");
  const candidato =
    inicio >= 0 && fim > inicio ? limpo.slice(inicio, fim + 1) : limpo;
  return JSON.parse(candidato) as T;
}
