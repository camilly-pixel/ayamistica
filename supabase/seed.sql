-- ═══════════════════════════════════════════════════════════════════════
-- SEED — Meta inicial e primeira medição da conta.
-- Os agentes e o perfil da CEO são sincronizados automaticamente pelo
-- portal a partir do código (src/lib/agents/*) na primeira requisição —
-- ou manualmente via POST /api/seed.
-- ═══════════════════════════════════════════════════════════════════════

insert into goals (alvo_seguidores, seguidores_iniciais, inicio, prazo, status)
values (10000, 0, current_date, current_date + interval '30 days', 'ativa')
on conflict do nothing;

insert into account_metrics (dia, seguidores, alcance_dia, engajamento_dia)
values (current_date, 0, 0, 0)
on conflict (dia) do nothing;
