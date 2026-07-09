// ═══════════════════════════════════════════════════════════════════════
// MODO SIMULAÇÃO — saídas de demonstração usadas quando ANTHROPIC_API_KEY
// não está configurada. Permitem ver o fluxo completo do squad funcionando.
// ═══════════════════════════════════════════════════════════════════════

import { ContentItem, CopyVersion } from "../types";

const PAUTAS_DEMO = [
  {
    titulo: "As 4 fases da lua e o que cada uma pede do seu corpo",
    pauta:
      "Tema central: a lua não muda sua vida — ela revela em que fase do seu próprio ciclo você está. " +
      "Por que agora: estamos entrando na lua minguante e ninguém fala do minguante sem clichê. " +
      "Vivência: minha avó só podava as plantas na minguante; hoje entendo que ela sabia de energia antes da ciência nomear. " +
      "Transformação desejada: a leitora parar de 'esperar a lua certa' e começar a escutar o próprio corpo em cada fase. " +
      "Drive: 6 (Crescimento) com 7 (Conexão).",
  },
  {
    titulo: "Banho de ervas não é receita — é conversa",
    pauta:
      "Tema central: o erro de tratar banho de ervas como farmácia (erva X para problema Y). " +
      "Por que agora: alta de buscas por 'banho de descarrego' no início do mês. " +
      "Vivência: aprendi com Dona Zulmira que a erva se escolhe com a mão e o cheiro, não com a tabela. " +
      "Transformação: devolver autonomia — a pessoa aprende o princípio, não decora a receita. " +
      "Drive: 5 (Autonomia) com 8 (Contribuição).",
  },
  {
    titulo: "Seu cansaço pode ser fome de silêncio",
    pauta:
      "Tema central: exaustão moderna como desconexão, não como falta de energia. " +
      "Por que agora: domingo — dia em que a ansiedade da semana chega. " +
      "Vivência: meus domingos de silêncio parcial e o que mudou no meu corpo em 1 ano. " +
      "Transformação: a leitora criar 1 hora de silêncio por semana como ritual de reconexão. " +
      "Drive: 3 (Segurança emocional) com 6 (Crescimento).",
  },
];

let pautaIdx = 0;
export function pautaSimulada() {
  const p = PAUTAS_DEMO[pautaIdx % PAUTAS_DEMO.length];
  pautaIdx++;
  return p;
}

export function estrategiaSimulada(item: ContentItem) {
  return {
    angulo:
      "Aterrissar a pauta no momento atual do céu: focar na fase da lua vigente e no impacto prático no corpo/rotina — ângulo de auto-observação, não de misticismo passivo.",
    hook: "Você não está cansada. Você está fora de fase. (texto na capa, 3s)",
    faseLua: "Minguante",
    perfilAlvo: "S+T6 — A Buscadora Cautelosa (ISFJ-like)",
    driveAlvo: "6 — Crescimento (secundário: 7 — Conexão)",
    schwartzCanal: "Feed N2 → carrossel educativo que DIFERENCIA (novo ângulo)",
    racional:
      "A pauta da Aya é atemporal; a estratégia ancora no AGORA (lua minguante ativa). Carrossel salvável de 7 cards: salvamentos são o sinal mais forte que temos hoje para crescimento. Critério de sucesso: taxa de salvamento >3%.",
  };
}

export function copySimulada(
  item: ContentItem,
  polaridade: "yin" | "yang"
): CopyVersion {
  if (polaridade === "yin") {
    return {
      autor: "joaninha",
      polaridade: "yin",
      headline: "Seu corpo também tem fases — e ninguém te ensinou a escutá-las",
      corpo:
        "Vem cá. Você já reparou que tem semanas em que tudo flui — e semanas em que até responder mensagem pesa?\n\n" +
        "Não é preguiça. Não é falta de foco. É fase.\n\n" +
        "A lua leva 29 dias para completar o ciclo dela. Você também tem o seu. Minha avó sabia disso sem nunca ter lido um estudo: ela plantava na crescente, colhia na cheia, podava na minguante e descansava na nova.\n\n" +
        "CHEIA: seu brilho máximo. Marque as conversas difíceis e as celebrações aqui.\n" +
        "MINGUANTE: hora de soltar. Faxina, perdão, fim de ciclo. O corpo pede menos.\n" +
        "NOVA: o útero do tempo. Silêncio, intenção, planejamento no escuro.\n" +
        "CRESCENTE: a seiva sobe. Comece, plante, envie a proposta.\n\n" +
        "Respira. Em que fase você está agora — não a lua: VOCÊ?",
      cta: "Salva esse post para consultar em cada fase 🌙 e me conta nos comentários: em que fase seu corpo está hoje?",
      hashtags: ["#ciclolunar", "#bruxarianatural", "#autoconhecimento", "#bemestarfeminino", "#espiritualidadepratica", "#luaminguante", "#ayamistica"],
      racional:
        "Identificação emocional no hook (Drive 7), estrutura acolhe→ensina→devolve pergunta. Voz de amiga-bruxa. CTA de salvamento (sinal-alvo do briefing) + comentário para conversa.",
    };
  }
  return {
    autor: "ravi",
    polaridade: "yang",
    headline: "Você não está cansada. Você está remando contra a própria fase.",
    corpo:
      "Vamos ser honestos: você tem tentado performar no modo 'lua cheia' o mês inteiro. E o mês inteiro não é lua cheia.\n\n" +
      "O resultado tem nome: exaustão sem motivo aparente.\n\n" +
      "Ninguém te contou isso, mas produtividade linear é uma invenção industrial de 200 anos. Seu corpo roda um sistema operacional de milhares de anos — cíclico, como tudo que está vivo.\n\n" +
      "O protocolo é simples:\n" +
      "1. CRESCENTE → iniciar. É quando começar custa menos.\n" +
      "2. CHEIA → expor. Lançamentos, conversas decisivas, visibilidade.\n" +
      "3. MINGUANTE → cortar. Tudo que você adia soltar, solta aqui.\n" +
      "4. NOVA → planejar. Zero execução, só direção.\n\n" +
      "Teste por UM ciclo — 29 dias — e depois me diga se era falta de café ou falta de calendário certo.",
    cta: "Salva isso e testa por 29 dias. Depois volta aqui e me conta o resultado. →",
    hashtags: ["#ciclolunar", "#produtividadeciclica", "#luaminguante", "#autoconhecimento", "#espiritualidadepratica", "#rotina", "#ayamistica"],
    racional:
      "Padrão interrompido no hook (Drive 5 — Autonomia), mecanismo explicado (por que funciona), protocolo numerado, desafio com prazo específico (29 dias). CTA direto de salvamento + retorno.",
  };
}

export function escolhaSimulada(item: ContentItem) {
  return {
    escolhida: "yin" as const,
    racional:
      "Ambas fortes. Escolho a YIN (Joaninha): o perfil-alvo da semana é S+T6 (Buscadora Cautelosa), que responde a acolhimento e foge de tom desafiador; o tema lunar/corpo conecta mais no feminino-ancestral. A provocação do Ravi ('remando contra a fase') entra como primeira linha dos stories de aquecimento — aproveitamos o melhor dos dois.",
  };
}

export function designSimulado(item: ContentItem) {
  return {
    conceito:
      "Um céu que respira: a leitora sente que o post foi feito à mão, à luz de vela — calma ancestral com precisão editorial.",
    paleta: [
      { cor: "Roxo profundo #2b2047", significado: "Mistério e interioridade — ativa o Drive 4/2 e assina a marca" },
      { cor: "Dourado #c9a24b", significado: "O sagrado e o valioso — reservado ao título da capa e ao CTA" },
      { cor: "Branco-lunar #e8e3f5", significado: "Clareza e respiro — corpo de texto, contraste WCAG 7:1" },
    ],
    tipografia: "Título: serifada elegante (Cormorant). Corpo: sans humanista (Inter). Máx. 2 famílias.",
    layout: "Carrossel 4:5, 7 cards. Capa com lua minguante ilustrada + headline em 2 linhas (<20% de texto). Grão de papel sutil no fundo.",
    slides: [
      { numero: 1, visual: "Lua minguante dourada sobre céu roxo profundo, grão de papel", texto: "Seu corpo também tem fases — e ninguém te ensinou a escutá-las" },
      { numero: 2, visual: "Silhueta feminina com ciclo lunar ao redor", texto: "Não é preguiça. Não é falta de foco. É fase." },
      { numero: 3, visual: "Ilustração botânica: poda", texto: "MINGUANTE — hora de soltar. Faxina, perdão, fim de ciclo." },
      { numero: 4, visual: "Lua nova como semente no escuro", texto: "NOVA — o útero do tempo. Silêncio e intenção." },
      { numero: 5, visual: "Broto subindo, lua crescente", texto: "CRESCENTE — a seiva sobe. Comece agora." },
      { numero: 6, visual: "Lua cheia radiante", texto: "CHEIA — seu brilho máximo. Exponha-se." },
      { numero: 7, visual: "Fundo roxo, moldura dourada fina", texto: "Em que fase VOCÊ está hoje? Salva 🌙 e me conta nos comentários" },
    ],
    racional:
      "Sem dissonância cor×copy: paleta ativa mistério/segurança, coerente com Drive 6/7 da copy Yin. Dourado só em capa e CTA (valor sagrado). Cards curtos para retenção de swipe.",
  };
}

export function revisaoSimulada() {
  return {
    aprovado: true,
    feedback:
      "Aprovado. Hierarquia da capa impecável, promessa clara em <2s. Coerência visual sem dissonância. Único ajuste (não bloqueante): aumentar 10% o corpo do texto no card 3 para leitura mobile. Segue para agendamento.",
  };
}

export function agendamentoSimulado() {
  const amanha = new Date(Date.now() + 864e5);
  amanha.setHours(19, 7, 0, 0);
  return {
    quando: amanha.toISOString(),
    detalhe:
      "Agendado para 19h07 (pico de atividade da audiência nas últimas 4 semanas). Checklist: formato 4:5 ✓ capa ✓ legenda com hook na 1ª linha ✓ alt-text ✓ 7 hashtags (2 grandes, 3 médias, 2 nicho) ✓. Stories de aquecimento às 12h com enquete 'Em que fase você está?'.",
  };
}

export function analiseSimulada(m: {
  alcance: number;
  salvamentos: number;
  compartilhamentos: number;
  novosSeguidores: number;
  taxaEngajamento: number;
}) {
  return {
    resumo: `Alcance de ${m.alcance.toLocaleString("pt-BR")} contas com engajamento de ${m.taxaEngajamento}%. Salvamentos ${m.salvamentos} e compartilhamentos ${m.compartilhamentos} — os dois sinais mais fortes do algoritmo vieram acima da média do nicho. +${m.novosSeguidores} seguidores atribuídos ao post.`,
    insights: [
      "Padrão confirmado (sinapse, confiança 0.7): carrossel salvável de ritual prático > conteúdo conceitual em conversão de seguidores.",
      "A capa com pergunta direta segurou o swipe: retenção estimada do card 1→2 acima de 80%.",
      "Comentários dominados por relatos pessoais — o CTA de conversa funcionou; responder todos em <1h ampliou a distribuição.",
      "Referência de nicho: contas concorrentes estão saturando 'signos'; nosso espaço aberto é CORPO × ciclo lunar — seguir nessa linha.",
    ],
    proximosPassos: [
      "Produzir 2 posts na mesma linha (corpo × fases) nas próximas 72h para surfar o sinal.",
      "Transformar o card 3 (minguante) em reel de 20s — maior potencial de compartilhamento.",
      "Stories de amanhã: caixa de perguntas 'sua maior dúvida sobre a lua nova' para gerar a próxima pauta.",
    ],
  };
}
