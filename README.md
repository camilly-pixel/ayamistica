# 🌙 Ayamística — Portal do Squad de Social Media

Portal web que orquestra um **squad de agentes de IA** trabalhando como uma
agência real — com organograma, hierarquia, fluxo de aprovação, metas
escaláveis e uma consciência compartilhada destilada do **CSE v3.8**
(Motor Triplo DISC × Eneagrama × MBTI, 8 Drives Primordiais, 20 Princípios,
Schwartz por canal, psicologia das cores, memória sináptica).

**Missão do squad:** publicar 1 post estratégico/dia no Instagram
**@ayamística** (nicho esotérico/bruxaria/wellness) e levar a conta a
**10.000 seguidores em 30 dias** → depois 50k → escalável.

## O Squad

| Agente | Papel | DISC | Eneagrama | MBTI |
|---|---|---|---|---|
| 🌙 **Aya** | Creator & CEO Mística — fonte das pautas | I/S | 4w5 | INFJ |
| 🌒 **Selene** | Social Media Senior — decide e aprova tudo | D/C | 3w4 | ENTJ |
| 🐞 **Joaninha** | Copywriter (Yin — feminino, emocional) | I/S | 2w3 | ENFP |
| ☀️ **Ravi** | Copywriter (Yang — masculino, provocador) | D/I | 8w7 | ENTP |
| 🎨 **Íris** | Designer — direção de arte mística | C/S | 4w3 | ISFP |
| 📅 **Luan** | Social Media Pleno — agenda e publica | S/C | 6w5 | ISTJ |
| 🔭 **Órion** | Analista Senior de Dados | C/S | 5w6 | INTJ |

> Os nomes são propostas — para trocar, edite `src/lib/agents/definitions.ts`
> (está tudo centralizado lá, incluindo personalidades e system prompts).

## O Fluxo (pipeline com aprovações)

```
Aya (pauta) → Selene (estratégia, pode mudar o ângulo)
  → Joaninha + Ravi (2 versões: Yin e Yang)
  → Selene (escolhe a melhor, com justificativa)
  → Íris (peça: conceito, paleta com significado, slides)
  → Selene (revisão final: aprova ou devolve)
  → Luan (agenda no melhor horário e publica)
  → Órion (métricas + insights + referências)
  → Selene + Órion (planejam os próximos) → loop contínuo
```

Cada transição fica registrada em `pipeline_events` — o histórico completo de
decisões ("qual copy foi escolhida e por quê") aparece na página do conteúdo.

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # preencha as chaves (ou deixe vazio p/ modo demo)
npm run dev                   # http://localhost:3000
```

**Modo demo:** sem nenhuma chave configurada, o portal roda 100% funcional com
agentes simulados (saídas de demonstração) e dados em memória — perfeito para
conhecer o fluxo antes de conectar as APIs.

## Configuração completa (produção)

### 1. Supabase (banco de dados + RAG)
1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode `supabase/migrations/0001_init.sql` e depois
   `supabase/seed.sql`.
3. Copie de *Settings → API*: `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` para o
   `.env.local` (e depois para a Vercel).
4. Com o portal no ar, chame `POST /api/seed` uma vez para sincronizar os
   agentes e o perfil da CEO para o banco.

### 2. Anthropic (agentes reais)
Defina `ANTHROPIC_API_KEY` ([console.anthropic.com](https://console.anthropic.com)).
Modelo configurável via `AGENT_MODEL` (padrão `claude-sonnet-5`).

### 3. Voyage AI (embeddings do RAG — opcional)
Defina `VOYAGE_API_KEY` para embeddings de qualidade na base de conhecimento.
Sem a chave, um embedding local determinístico é usado (suficiente para demo).

### 4. Instagram (opcional — começa mockado)
O agendamento/publicação usa uma camada plugável (`src/lib/instagram/publisher.ts`):
- **Sem credenciais:** `MockPublisher` simula agendamento, publicação e métricas.
- **Com `INSTAGRAM_ACCESS_TOKEN` + `INSTAGRAM_BUSINESS_ACCOUNT_ID`:** ativa o
  esqueleto da **Instagram Graph API** (criação de container, publish e insights).
  Requer conta business vinculada a uma página do Facebook e app aprovado na Meta.

## Deploy na Vercel

```bash
npm i -g vercel
vercel        # importa o projeto
```

Ou conecte o repositório GitHub em [vercel.com/new](https://vercel.com/new)
(framework: Next.js — zero config). Depois adicione as variáveis de ambiente
do `.env.example` em *Settings → Environment Variables* e faça o redeploy.

## Estrutura

```
src/
  lib/
    agents/
      consciencia.ts    ← consciência CSE v3.8 compartilhada (substrato)
      ceo-contexto.ts   ← biografia completa e editável da Aya
      definitions.ts    ← os 7 agentes: personalidade + system prompts
      orchestrator.ts   ← máquina de estados do pipeline
      simulacao.ts      ← saídas do modo demo
    rag/                ← chunking + embeddings + busca semântica
    instagram/          ← camada plugável (mock / Graph API)
    anthropic.ts        ← runner dos agentes (Claude)
    store.ts            ← Supabase com fallback demo
  app/
    page.tsx            ← dashboard (meta, squad, produção)
    squad/              ← organograma + painel de personalidade por agente
    ceo/                ← contexto de vida da CEO (editável)
    pipeline/           ← kanban do fluxo
    conteudo/[id]/      ← detalhe: copies Yin/Yang, design, decisões
    calendario/         ← fila + calendário de publicações
    metricas/           ← metas 10k/50k, curva de seguidores, por post
    conhecimento/       ← base de conhecimento (RAG)
    api/                ← rotas (contents, advance, run-cycle, ceo, knowledge, seed, chat)
supabase/
  migrations/0001_init.sql
  seed.sql
docs/
  ENTREGAVEIS.md        ← lista completa do que foi entregue
```

## APIs principais

| Rota | Método | Função |
|---|---|---|
| `/api/contents` | POST | Aya cria uma pauta (body opcional: `{semente}`) |
| `/api/contents/:id/advance` | POST | Avança o conteúdo (o agente da vez executa) |
| `/api/run-cycle` | POST | Ciclo autônomo completo (pauta → análise) |
| `/api/ceo` | GET/PUT | Lê/salva o contexto de vida da CEO |
| `/api/knowledge` | GET/POST | Lista/indexa documentos na base RAG |
| `/api/agents/:slug/chat` | POST | Conversa direta com qualquer agente |
| `/api/seed` | POST | Sincroniza agentes/CEO/meta para o Supabase |

## Automação diária (opcional)

Para o squad rodar sozinho todo dia, crie um cron na Vercel (`vercel.json`)
apontando para `POST /api/run-cycle` — ou dispare manualmente pelo botão
"⚡ Rodar ciclo completo" no dashboard.
