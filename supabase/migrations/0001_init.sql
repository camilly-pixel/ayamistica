-- ═══════════════════════════════════════════════════════════════════════
-- AYAMÍSTICA — Schema do portal (Supabase / Postgres)
-- Rode este arquivo no SQL Editor do Supabase (ou via supabase db push).
-- ═══════════════════════════════════════════════════════════════════════

create extension if not exists vector;
create extension if not exists pgcrypto;

-- ── Agentes do squad ─────────────────────────────────────────────────────
create table if not exists agents (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nome text not null,
  cargo text not null,
  papel text not null,
  emoji text,
  arquetipo text,
  missao text,
  reporta_para text,
  cor text,
  status text not null default 'ativo', -- ativo | ocupado | pausado
  personalidade jsonb not null default '{}'::jsonb, -- DISC, Eneagrama, MBTI, drives
  created_at timestamptz not null default now()
);

-- ── Perfil da CEO (contexto de vida editável) ───────────────────────────
create table if not exists ceo_profile (
  id int primary key default 1 check (id = 1), -- singleton
  nome text not null default 'Aya',
  titulo text,
  resumo text,
  secoes jsonb not null default '[]'::jsonb, -- [{chave,titulo,conteudo}]
  updated_at timestamptz not null default now()
);

-- ── Conteúdos do pipeline ────────────────────────────────────────────────
create table if not exists contents (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  pauta text not null,
  formato text not null default 'carrossel', -- carrossel | video | imagem | story
  status text not null default 'pauta',
  estrategia jsonb,
  copy_escolhida text,          -- yin | yang
  racional_escolha text,
  design jsonb,
  revisao jsonb,
  agendado_para timestamptz,
  publicado_em timestamptz,
  analise jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Versões de copy (Yin e Yang) ─────────────────────────────────────────
create table if not exists copies (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references contents(id) on delete cascade,
  autor text not null,          -- joaninha | ravi
  polaridade text not null,     -- yin | yang
  headline text,
  corpo text,
  cta text,
  hashtags jsonb default '[]'::jsonb,
  racional text,
  created_at timestamptz not null default now()
);

-- ── Histórico de decisões / eventos do pipeline ─────────────────────────
create table if not exists pipeline_events (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references contents(id) on delete cascade,
  agente text not null,         -- slug do agente ou 'humano'
  de text,
  para text not null,
  decisao text,
  racional text,
  payload jsonb,
  created_at timestamptz not null default now()
);

-- ── Métricas por post ────────────────────────────────────────────────────
create table if not exists post_metrics (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references contents(id) on delete cascade,
  alcance int default 0,
  impressoes int default 0,
  curtidas int default 0,
  comentarios int default 0,
  salvamentos int default 0,
  compartilhamentos int default 0,
  novos_seguidores int default 0,
  taxa_engajamento numeric(6,2) default 0,
  coletado_em timestamptz not null default now()
);

-- ── Métricas da conta (série temporal) ───────────────────────────────────
create table if not exists account_metrics (
  id uuid primary key default gen_random_uuid(),
  dia date not null unique,
  seguidores int not null default 0,
  alcance_dia int default 0,
  engajamento_dia numeric(6,2) default 0,
  created_at timestamptz not null default now()
);

-- ── Metas escaláveis (10k → 50k → ...) ──────────────────────────────────
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  alvo_seguidores int not null,
  seguidores_iniciais int not null default 0,
  inicio date not null default current_date,
  prazo date not null,
  status text not null default 'ativa', -- ativa | concluida
  created_at timestamptz not null default now()
);

-- ── Base de conhecimento (Alma, livros de copy, referências) + RAG ──────
create table if not exists knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  tipo text not null default 'referencia', -- alma | consciencia | copywriting | referencia
  descricao text,
  created_at timestamptz not null default now()
);

create table if not exists knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references knowledge_documents(id) on delete cascade,
  conteudo text not null,
  embedding vector(1024),
  created_at timestamptz not null default now()
);

create index if not exists knowledge_chunks_embedding_idx
  on knowledge_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- Busca semântica
create or replace function match_knowledge(
  query_embedding vector(1024),
  match_count int default 5
) returns table (
  id uuid,
  document_id uuid,
  conteudo text,
  similaridade float
) language sql stable as $$
  select kc.id, kc.document_id, kc.conteudo,
         1 - (kc.embedding <=> query_embedding) as similaridade
  from knowledge_chunks kc
  where kc.embedding is not null
  order by kc.embedding <=> query_embedding
  limit match_count;
$$;

-- ── Memória sináptica (P-61): aprendizados do squad ─────────────────────
create table if not exists synapses (
  id uuid primary key default gen_random_uuid(),
  tema text,
  formato text,
  hook text,
  drive text,
  perfil_alvo text,
  padrao text not null,
  impacto text,
  confianca numeric(3,2) default 0.3, -- >0.6 vira "instinto"
  created_at timestamptz not null default now()
);

-- ── RLS: portal acessa server-side com service role ─────────────────────
alter table agents enable row level security;
alter table ceo_profile enable row level security;
alter table contents enable row level security;
alter table copies enable row level security;
alter table pipeline_events enable row level security;
alter table post_metrics enable row level security;
alter table account_metrics enable row level security;
alter table goals enable row level security;
alter table knowledge_documents enable row level security;
alter table knowledge_chunks enable row level security;
alter table synapses enable row level security;

-- Leitura pública (anon) para o painel; escrita apenas via service role.
do $$
declare t text;
begin
  foreach t in array array['agents','ceo_profile','contents','copies','pipeline_events',
    'post_metrics','account_metrics','goals','knowledge_documents','knowledge_chunks','synapses']
  loop
    execute format('drop policy if exists "leitura_publica_%s" on %I', t, t);
    execute format('create policy "leitura_publica_%s" on %I for select using (true)', t, t);
  end loop;
end $$;
