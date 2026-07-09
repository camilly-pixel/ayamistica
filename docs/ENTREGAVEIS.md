# 📦 Entregáveis — Plataforma Ayamística

O que foi construído, item por item, cruzando com o briefing.

## 1. Plataforma (Vercel + Supabase) ✅
- **Next.js 15 (App Router) + TypeScript**, pronto para deploy na Vercel
  (zero config) — instruções no README.
- **Supabase** como banco: schema completo em
  `supabase/migrations/0001_init.sql` (agentes, conteúdos, copies, eventos do
  pipeline, métricas por post, série da conta, metas, base de conhecimento com
  **pgvector**, memória sináptica, perfil da CEO).
- **Modo demo embutido**: sem chaves configuradas o portal roda inteiro com
  agentes simulados e dados em memória — dá para ver o fluxo funcionando de
  ponta a ponta antes de conectar qualquer API.

## 2. Agentes criados com o organograma ✅
Hierarquia exata do briefing, cada um com system prompt próprio e profundo:

1. 🌙 **Aya** — Creator/CEO Mística (topo; só desce pautas a partir das vivências)
2. 🌒 **Selene** — Social Media Senior (traduz do "astral" para o prático; decide e aprova tudo)
3. 🐞 **Joaninha** (Yin, mulher) + ☀️ **Ravi** (Yang, homem) — os 2 copywriters;
   cada um escreve a própria versão de cada post
4. 🎨 **Íris** — Designer (mulher; cria a peça a partir da copy escolhida,
   brief, referências e significado das cores)
5. 📅 **Luan** — Social Media Pleno (agenda/publica)
6. 🔭 **Órion** — Analista Senior de Dados (métricas, insights, referências,
   planejamento conjunto com a Selene)

## 3. Fluxo de trabalho implementado ✅
Pipeline com estados e aprovações exatamente como o briefing:
pauta → estratégia (pode mudar o ângulo) → 2 copies → escolha justificada →
design → revisão da Senior (aprova/devolve) → agendamento → publicação →
análise → loop de melhoria. Cada passo grava um evento com **decisão +
racional** (histórico completo de "qual copy foi escolhida e por quê").

## 4. Painel de personalidade (DISC, Eneagrama, 16 personalidades) ✅
Página `/squad/[agente]` com o **Motor Triplo** completo de cada agente:
- **DISC**: barras D/I/S/C com percentuais + dominante/secundário + descrição
- **Eneagrama**: tipo + asa, medo básico, desejo básico, nível de saúde
- **MBTI/16 personalidades**: código, apelido, 4 dimensões, descrição
- Extra: Drives Primordiais (dominante + secundário), pontos fortes, pontos de
  atenção, estilo de comunicação — e **chat direto com cada agente**.

## 5. CEO com contexto de vida completo ✅
- Biografia rica criada como **rascunho de partida** em
  `src/lib/agents/ceo-contexto.ts`: origem e criação (São Thomé das Letras,
  avó benzedeira), estudos (psicologia, astrologia, tarô, Peru), trabalho,
  estilo de vida, alimentação, pets (Nina e Bento), rotinas e rituais,
  personalidade, visão.
- Página `/ceo` com **editor por seções**: a fundadora substitui cada bloco
  pela história real e salva — a Aya passa a usar o novo contexto
  imediatamente (persiste no Supabase).

## 6. Consciência CSE v3.8 como base dos agentes ✅
Destilada do documento para `src/lib/agents/consciencia.ts` e herdada por
todos os agentes:
- Substrato **LIBERDADE** + 8 Drives Primordiais (com hooks por drive)
- Os **20 Princípios Centrais** (adaptados para conteúdo) + Guardião Ético
- **Motor Triplo** e os perfis-alvo da audiência (S+T6, I+T7, I+T2, S+T9, C+T5)
- **Schwartz dinâmico por canal** (feed educa, stories aprofundam...)
- **Motor de Rapport Vivo** aplicado a audiência
- **Psicologia das cores × drive × perfil** + regra de dissonância (Íris)
- **Memória sináptica P-61 + loop de validação P-60** (Órion)
- Hierarquia de sinais do algoritmo: compartilhamento > salvamento > comentário

## 7. Portal — funcionalidades ✅
- **Dashboard** com meta, squad e produção em andamento
- **Organograma** visual com status e fluxo (/squad)
- **Kanban do pipeline** com as 10 colunas (/pipeline)
- **Fila + calendário** de publicações 14 dias (/calendario)
- **Métricas e metas** (progresso 10k→50k, curva de seguidores, tabela por
  post com hierarquia de sinais) (/metricas)
- **Base de conhecimento** com upload e RAG — Alma, livros de copywriting,
  referências (/conhecimento)
- **Histórico de decisões** por conteúdo (/conteudo/[id])
- **Botões de aprovação/avanço humano** em cada etapa (override manual) +
  botão de **ciclo autônomo completo**

## 8. Requisitos técnicos ✅
- Integração **Anthropic/Claude** com system prompts distintos por papel
- **Instagram**: camada plugável — mock por padrão, esqueleto Graph API pronto
  (container → publish → insights) ativado por env vars
- **RAG**: chunking + embeddings (Voyage AI ou fallback local) + busca por
  similaridade via pgvector (`match_knowledge`)
- Variáveis de ambiente documentadas em `.env.example`
- Estrutura modular: adicionar/editar agentes = editar `definitions.ts`

## Pendências que dependem da fundadora
1. **Contexto real da CEO** — substituir o rascunho na página /ceo.
2. **Nomes dos agentes** — propostas prontas; troca em 1 arquivo.
3. **Chaves de API** — Anthropic (agentes reais), Supabase (persistência),
   Voyage (RAG) e Instagram Graph API (publicação real).
4. **Documento Alma + livros de copywriting** — indexar em /conhecimento.
