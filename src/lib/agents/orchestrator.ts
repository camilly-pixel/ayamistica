// ═══════════════════════════════════════════════════════════════════════
// ORQUESTRADOR DO PIPELINE
//
// Fluxo obrigatório (do briefing):
//   1. Aya (CEO) define a pauta
//   2. Selene traduz em estratégia prática (pode mudar o ângulo)
//   3. Joaninha (Yin) + Ravi (Yang) escrevem 2 versões
//   4. Selene escolhe a melhor cópia (com justificativa)
//   5. Íris cria a peça (brief + cores + referências)
//   6. Selene revisa e aprova (ou devolve)
//   7. Luan agenda/publica no Instagram
//   8. Órion coleta métricas e insights
//   9. Selene + Órion planejam os próximos posts (loop contínuo)
// ═══════════════════════════════════════════════════════════════════════

import { llmConfigurado, parseJson, runAgent } from "../anthropic";
import { getPublisher } from "../instagram/publisher";
import {
  addCopy,
  addEvent,
  createContent,
  getContent,
  registrarSeguidores,
  savePostMetrics,
  updateContent,
} from "../store";
import { ContentItem, CopyVersion, PostMetrics } from "../types";
import {
  agendamentoSimulado,
  analiseSimulada,
  copySimulada,
  designSimulado,
  escolhaSimulada,
  estrategiaSimulada,
  pautaSimulada,
  revisaoSimulada,
} from "./simulacao";

const simulado = () => !llmConfigurado();

// ── Passo 1: Aya cria a pauta ────────────────────────────────────────────
export async function criarPauta(sementeOpcional?: string): Promise<ContentItem> {
  let titulo: string;
  let pauta: string;

  if (simulado()) {
    const p = pautaSimulada();
    titulo = p.titulo;
    pauta = p.pauta;
  } else {
    const tarefa = `Crie UMA pauta para o post de hoje do @ayamística.
${sementeOpcional ? `A fundadora sugeriu como semente: "${sementeOpcional}".` : "Escolha o tema a partir das suas vivências e do momento (fase da lua, energia do coletivo)."}
Responda APENAS com JSON: {"titulo": "...", "pauta": "texto com: tema central, por que agora, vivência pessoal que ancora, transformação desejada, drive primordial ativado"}`;
    const out = await runAgent("aya", tarefa, {
      ragQuery: sementeOpcional || "identidade da marca alma proposito tom de voz",
    });
    const json = parseJson<{ titulo: string; pauta: string }>(out);
    titulo = json.titulo;
    pauta = json.pauta;
  }

  const item = await createContent({ titulo, pauta, formato: "carrossel" });
  await addEvent({
    content_id: item.id,
    agente: "aya",
    de: null,
    para: "pauta",
    decisao: `Pauta criada: "${titulo}"`,
    racional: pauta,
  });
  return item;
}

// ── Avança um conteúdo para o próximo estágio ────────────────────────────
export async function avancarPipeline(contentId: string): Promise<ContentItem> {
  const item = await getContent(contentId);
  if (!item) throw new Error("Conteúdo não encontrado");

  switch (item.status) {
    case "pauta":
      return etapaEstrategia(item);
    case "estrategia":
      return etapaCopy(item);
    case "copy":
      return etapaEscolhaCopy(item);
    case "escolha_copy":
      return etapaDesign(item);
    case "design":
      return etapaRevisao(item);
    case "revisao":
    case "aprovado":
      return etapaAgendar(item);
    case "agendado":
      return etapaPublicar(item);
    case "publicado":
      return etapaAnalisar(item);
    default:
      return item;
  }
}

async function recarregar(id: string): Promise<ContentItem> {
  const c = await getContent(id);
  if (!c) throw new Error("Conteúdo sumiu do banco");
  return c;
}

// ── Passo 2: Selene → estratégia ─────────────────────────────────────────
async function etapaEstrategia(item: ContentItem): Promise<ContentItem> {
  let estrategia: ContentItem["estrategia"];
  if (simulado()) {
    estrategia = estrategiaSimulada(item);
  } else {
    const tarefa = `Pauta recebida da Aya (CEO):
TÍTULO: ${item.titulo}
PAUTA: ${item.pauta}

Traduza para estratégia prática de Instagram. Você PODE mudar o ângulo se fizer sentido para o momento (fase da lua atual, trends, perfil que está convertendo).
Responda APENAS com JSON:
{"angulo":"...","hook":"texto do gancho de 3s","faseLua":"...","perfilAlvo":"combo do Motor Triplo + nome do perfil","driveAlvo":"...","schwartzCanal":"canal + nível + o que o conteúdo deve fazer","formato":"carrossel|video|imagem","racional":"por que esta estratégia serve à meta de 10k"}`;
    const out = await runAgent("selene", tarefa, { ragQuery: item.pauta });
    const json = parseJson<Record<string, string>>(out);
    estrategia = json;
    if (json.formato && ["carrossel", "video", "imagem", "story"].includes(json.formato)) {
      await updateContent(item.id, { formato: json.formato as ContentItem["formato"] });
    }
  }
  await updateContent(item.id, { estrategia, status: "estrategia" });
  await addEvent({
    content_id: item.id,
    agente: "selene",
    de: "pauta",
    para: "estrategia",
    decisao: `Ângulo definido: ${estrategia?.angulo ?? ""}`,
    racional: estrategia?.racional ?? "",
  });
  return recarregar(item.id);
}

// ── Passo 3: Copywriters Yin + Yang ──────────────────────────────────────
async function etapaCopy(item: ContentItem): Promise<ContentItem> {
  const brief = `BRIEFING DA SELENE:
Título: ${item.titulo}
Pauta da Aya: ${item.pauta}
Estratégia: ${JSON.stringify(item.estrategia)}
Formato: ${item.formato}

Escreva a SUA versão completa do post.
Responda APENAS com JSON:
{"headline":"primeira linha/capa","corpo":"texto completo da legenda (com quebras \\n)","cta":"chamada final","hashtags":["#..."],"racional":"suas escolhas de copy e por quê"}`;

  let yin: CopyVersion;
  let yang: CopyVersion;
  if (simulado()) {
    yin = copySimulada(item, "yin");
    yang = copySimulada(item, "yang");
  } else {
    const [outYin, outYang] = await Promise.all([
      runAgent("joaninha", brief, { ragQuery: `copywriting ${item.titulo}` }),
      runAgent("ravi", brief, { ragQuery: `copywriting ${item.titulo}` }),
    ]);
    const jYin = parseJson<Omit<CopyVersion, "autor" | "polaridade">>(outYin);
    const jYang = parseJson<Omit<CopyVersion, "autor" | "polaridade">>(outYang);
    yin = { ...jYin, autor: "joaninha", polaridade: "yin" };
    yang = { ...jYang, autor: "ravi", polaridade: "yang" };
  }
  await addCopy(item.id, yin);
  await addCopy(item.id, yang);
  await updateContent(item.id, { status: "copy" });
  await addEvent({
    content_id: item.id,
    agente: "joaninha",
    de: "estrategia",
    para: "copy",
    decisao: `Versão Yin entregue: "${yin.headline}"`,
    racional: yin.racional,
  });
  await addEvent({
    content_id: item.id,
    agente: "ravi",
    de: "estrategia",
    para: "copy",
    decisao: `Versão Yang entregue: "${yang.headline}"`,
    racional: yang.racional,
  });
  return recarregar(item.id);
}

// ── Passo 4: Selene escolhe a copy ───────────────────────────────────────
async function etapaEscolhaCopy(item: ContentItem): Promise<ContentItem> {
  let escolhida: "yin" | "yang";
  let racional: string;
  if (simulado()) {
    const e = escolhaSimulada(item);
    escolhida = e.escolhida;
    racional = e.racional;
  } else {
    const tarefa = `Estratégia: ${JSON.stringify(item.estrategia)}

VERSÃO YIN (Joaninha): ${JSON.stringify(item.copies.find((c) => c.polaridade === "yin"))}
VERSÃO YANG (Ravi): ${JSON.stringify(item.copies.find((c) => c.polaridade === "yang"))}

Escolha a versão que MAIS SERVE à estratégia e à meta (não por gosto). Aproveite: diga se algo da versão perdedora deve ser reaproveitado (ex.: nos stories).
Responda APENAS com JSON: {"escolhida":"yin|yang","racional":"justificativa específica"}`;
    const out = await runAgent("selene", tarefa);
    const json = parseJson<{ escolhida: "yin" | "yang"; racional: string }>(out);
    escolhida = json.escolhida;
    racional = json.racional;
  }
  await updateContent(item.id, {
    copyEscolhida: escolhida,
    racionalEscolha: racional,
    status: "escolha_copy",
  });
  await addEvent({
    content_id: item.id,
    agente: "selene",
    de: "copy",
    para: "escolha_copy",
    decisao: `Copy escolhida: ${escolhida === "yin" ? "Yin (Joaninha)" : "Yang (Ravi)"}`,
    racional,
  });
  return recarregar(item.id);
}

// ── Passo 5: Íris cria o design ──────────────────────────────────────────
async function etapaDesign(item: ContentItem): Promise<ContentItem> {
  let design: ContentItem["design"];
  if (simulado()) {
    design = designSimulado(item);
  } else {
    const copy = item.copies.find((c) => c.polaridade === item.copyEscolhida);
    const tarefa = `Briefing: ${JSON.stringify(item.estrategia)}
Copy escolhida (${item.copyEscolhida}): ${JSON.stringify(copy)}
Formato: ${item.formato}

Crie a peça. Responda APENAS com JSON:
{"conceito":"1 frase","paleta":[{"cor":"nome + hex","significado":"por quê no contexto"}],"tipografia":"...","layout":"...","slides":[{"numero":1,"visual":"descrição do visual","texto":"texto do card"}],"racional":"como o design serve à estratégia + checagem de dissonância cor×copy"}`;
    const out = await runAgent("iris", tarefa, {
      ragQuery: `identidade visual referencias ${item.titulo}`,
      maxTokens: 3000,
    });
    design = parseJson<ContentItem["design"]>(out);
  }
  await updateContent(item.id, { design, status: "design" });
  await addEvent({
    content_id: item.id,
    agente: "iris",
    de: "escolha_copy",
    para: "design",
    decisao: `Peça criada: ${design?.conceito ?? ""}`,
    racional: design?.racional ?? "",
  });
  return recarregar(item.id);
}

// ── Passo 6: Selene revisa e aprova ──────────────────────────────────────
async function etapaRevisao(item: ContentItem): Promise<ContentItem> {
  let revisao: { aprovado: boolean; feedback: string };
  if (simulado()) {
    revisao = revisaoSimulada();
  } else {
    const tarefa = `Revisão final antes de publicar.
Estratégia: ${JSON.stringify(item.estrategia)}
Copy escolhida: ${JSON.stringify(item.copies.find((c) => c.polaridade === item.copyEscolhida))}
Design entregue: ${JSON.stringify(item.design)}

Valide: (1) peça cumpre o briefing? (2) coerência visual sem dissonância cor×copy? (3) régua ética ok? (4) hook da capa para o dedo em 3s?
Responda APENAS com JSON: {"aprovado":true|false,"feedback":"específico e acionável"}`;
    const out = await runAgent("selene", tarefa);
    revisao = parseJson<{ aprovado: boolean; feedback: string }>(out);
  }
  const novoStatus = revisao.aprovado ? "aprovado" : "escolha_copy";
  await updateContent(item.id, { revisao, status: novoStatus });
  await addEvent({
    content_id: item.id,
    agente: "selene",
    de: "design",
    para: novoStatus,
    decisao: revisao.aprovado ? "APROVADO para publicação" : "Devolvido para ajustes",
    racional: revisao.feedback,
  });
  return recarregar(item.id);
}

// ── Passo 7a: Luan agenda ────────────────────────────────────────────────
async function etapaAgendar(item: ContentItem): Promise<ContentItem> {
  const copy = item.copies.find((c) => c.polaridade === item.copyEscolhida);
  const legenda = copy
    ? `${copy.headline}\n\n${copy.corpo}\n\n${copy.cta}\n\n${copy.hashtags.join(" ")}`
    : item.titulo;

  let quando: string;
  let detalhe: string;
  if (simulado()) {
    const a = agendamentoSimulado();
    quando = a.quando;
    detalhe = a.detalhe;
  } else {
    const tarefa = `Post aprovado pela Selene. Título: ${item.titulo}. Formato: ${item.formato}.
Defina o melhor horário de publicação nas próximas 36h e execute seu checklist.
Responda APENAS com JSON: {"quando":"ISO 8601 com timezone -03:00","detalhe":"horário escolhido + por quê + checklist executado + plano de stories de aquecimento"}`;
    const out = await runAgent("luan", tarefa);
    const json = parseJson<{ quando: string; detalhe: string }>(out);
    quando = json.quando;
    detalhe = json.detalhe;
  }

  const pub = await getPublisher().agendar({ legenda, quando });
  await updateContent(item.id, { agendadoPara: quando, status: "agendado" });
  await addEvent({
    content_id: item.id,
    agente: "luan",
    de: "aprovado",
    para: "agendado",
    decisao: `Agendado para ${new Date(quando).toLocaleString("pt-BR")} [${getPublisher().nome}]`,
    racional: `${detalhe} | ${pub.detalhe}`,
  });
  return recarregar(item.id);
}

// ── Passo 7b: publicar ───────────────────────────────────────────────────
async function etapaPublicar(item: ContentItem): Promise<ContentItem> {
  const copy = item.copies.find((c) => c.polaridade === item.copyEscolhida);
  const legenda = copy
    ? `${copy.headline}\n\n${copy.corpo}\n\n${copy.cta}\n\n${copy.hashtags.join(" ")}`
    : item.titulo;
  const pub = await getPublisher().publicar({ legenda });
  const agora = new Date().toISOString();
  await updateContent(item.id, { publicadoEm: agora, status: "publicado" });
  await addEvent({
    content_id: item.id,
    agente: "luan",
    de: "agendado",
    para: "publicado",
    decisao: "Post publicado no @ayamística",
    racional: `${pub.detalhe} Primeira hora: responder todos os comentários.`,
  });
  return recarregar(item.id);
}

// ── Passo 8-9: Órion analisa ─────────────────────────────────────────────
async function etapaAnalisar(item: ContentItem): Promise<ContentItem> {
  const metricas: PostMetrics = (await getPublisher().coletarMetricas("post")) ?? {
    alcance: 0, impressoes: 0, curtidas: 0, comentarios: 0, salvamentos: 0,
    compartilhamentos: 0, novosSeguidores: 0, taxaEngajamento: 0,
  };

  let analise: NonNullable<ContentItem["analise"]>;
  if (simulado()) {
    analise = { ...analiseSimulada(metricas), metricas };
  } else {
    const tarefa = `Post publicado: "${item.titulo}" (formato ${item.formato}).
Estratégia usada: ${JSON.stringify(item.estrategia)}
Métricas coletadas: ${JSON.stringify(metricas)}

Analise seguindo seu método (número → contexto → padrão → recomendação). Inclua progresso rumo à meta de 10k e referências do nicho.
Responda APENAS com JSON: {"resumo":"...","insights":["..."],"proximosPassos":["..."]}`;
    const out = await runAgent("orion", tarefa, { maxTokens: 2500 });
    const json = parseJson<{ resumo: string; insights: string[]; proximosPassos: string[] }>(out);
    analise = { ...json, metricas };
  }

  await savePostMetrics(item.id, metricas);
  await registrarSeguidores(metricas.novosSeguidores);
  await updateContent(item.id, { analise, status: "analisado" });
  await addEvent({
    content_id: item.id,
    agente: "orion",
    de: "publicado",
    para: "analisado",
    decisao: `Métricas coletadas: +${metricas.novosSeguidores} seguidores, ${metricas.taxaEngajamento}% engajamento`,
    racional: analise.resumo ?? "",
  });
  return recarregar(item.id);
}

// ── Ciclo completo (autonomia): pauta → ... → analisado ─────────────────
export async function rodarCicloCompleto(semente?: string): Promise<ContentItem> {
  let item = await criarPauta(semente);
  // Avança até o fim (máx. 12 passos por segurança)
  for (let i = 0; i < 12 && item.status !== "analisado"; i++) {
    const anterior = item.status;
    item = await avancarPipeline(item.id);
    if (item.status === anterior) break; // revisão reprovada exige ação humana
  }
  return item;
}
