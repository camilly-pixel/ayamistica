import Link from "next/link";
import { notFound } from "next/navigation";
import { AGENTS, AGENT_BY_SLUG } from "@/lib/agents/definitions";
import { ChatAgente } from "@/components/ChatAgente";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return AGENTS.map((a) => ({ slug: a.slug }));
}

function BarraDisc({ rotulo, valor, cor }: { rotulo: string; valor: number; cor: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-semibold text-mystic-200">{rotulo}</span>
        <span className="text-mystic-400">{valor}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-mystic-800">
        <div
          className="h-full rounded-full"
          style={{ width: `${valor}%`, backgroundColor: cor }}
        />
      </div>
    </div>
  );
}

export default async function AgentePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = AGENT_BY_SLUG[slug];
  if (!a) notFound();
  const p = a.personalidade;
  const chefe = a.reportaPara ? AGENT_BY_SLUG[a.reportaPara] : null;

  return (
    <div className="space-y-6">
      <Link href="/squad" className="text-sm text-gold-400 hover:underline">
        ← voltar ao organograma
      </Link>

      <header className="card flex flex-wrap items-center gap-5">
        <div className="text-6xl">{a.emoji}</div>
        <div className="min-w-0 flex-1">
          <h1 className="h-display text-3xl" style={{ color: a.cor }}>
            {a.nome}
          </h1>
          <div className="text-sm text-mystic-300">{a.cargo}</div>
          <div className="mt-1 text-xs italic text-mystic-400">“{a.arquetipo}”</div>
          {chefe && (
            <div className="mt-2 text-xs text-mystic-400">
              Reporta para{" "}
              <Link href={`/squad/${chefe.slug}`} className="text-gold-400 hover:underline">
                {chefe.emoji} {chefe.nome}
              </Link>
            </div>
          )}
        </div>
        <div className="max-w-md text-sm text-mystic-300">{a.missao}</div>
      </header>

      {slug === "aya" && (
        <div className="card border-gold-500/40 text-sm text-mystic-200">
          🌙 A Aya tem um <b>contexto de vida completo</b> (criação, estudos,
          rotinas, pets, alimentação...) que alimenta as pautas dela.{" "}
          <Link href="/ceo" className="text-gold-400 hover:underline">
            Ver e editar o perfil da CEO →
          </Link>
        </div>
      )}

      {/* ── PAINEL DE PERSONALIDADE (Motor Triplo) ── */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* DISC */}
        <div className="card">
          <div className="mb-1 text-xs uppercase tracking-widest text-gold-400">
            Motor 1 · Comportamento
          </div>
          <h2 className="h-display mb-3 text-xl text-moon">
            DISC — {p.disc.dominante}/{p.disc.secundario}
          </h2>
          <div className="space-y-3">
            <BarraDisc rotulo="D — Dominância" valor={p.disc.d} cor="#e0913d" />
            <BarraDisc rotulo="I — Influência" valor={p.disc.i} cor="#d98ba3" />
            <BarraDisc rotulo="S — Estabilidade" valor={p.disc.s} cor="#5fa88f" />
            <BarraDisc rotulo="C — Consciência" valor={p.disc.c} cor="#6f8fd1" />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-mystic-300">
            {p.disc.descricao}
          </p>
        </div>

        {/* Eneagrama */}
        <div className="card">
          <div className="mb-1 text-xs uppercase tracking-widest text-gold-400">
            Motor 2 · Motivação
          </div>
          <h2 className="h-display mb-3 text-xl text-moon">
            Eneagrama {p.eneagrama.tipo}w{p.eneagrama.asa}
          </h2>
          <div className="mb-3 text-sm font-medium text-mystic-200">
            {p.eneagrama.nome}
          </div>
          <dl className="space-y-2 text-xs">
            <div>
              <dt className="text-mystic-400">Medo básico</dt>
              <dd className="text-mystic-200">{p.eneagrama.medoBasico}</dd>
            </div>
            <div>
              <dt className="text-mystic-400">Desejo básico</dt>
              <dd className="text-mystic-200">{p.eneagrama.desejoBasico}</dd>
            </div>
            <div>
              <dt className="text-mystic-400">Nível de saúde</dt>
              <dd>
                <span className="chip !text-[10px] capitalize">{p.eneagrama.nivelSaude}</span>
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-mystic-300">
            {p.eneagrama.descricao}
          </p>
        </div>

        {/* MBTI */}
        <div className="card">
          <div className="mb-1 text-xs uppercase tracking-widest text-gold-400">
            Motor 3 · Cognição
          </div>
          <h2 className="h-display mb-3 text-xl text-moon">
            {p.mbti.codigo} — {p.mbti.apelido}
          </h2>
          <div className="mb-3 grid grid-cols-2 gap-1">
            {Object.entries(p.mbti.dimensoes).map(([k, v]) => (
              <span key={k} className="chip !text-[10px]">
                {k}: {v}
              </span>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-mystic-300">{p.mbti.descricao}</p>
        </div>
      </section>

      {/* Drives + forças */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card">
          <h3 className="h-display mb-2 text-lg text-moon">Drives Primordiais</h3>
          <div className="space-y-3 text-sm">
            <div>
              <span className="chip border-gold-500/60 text-gold-300">
                Drive {p.driveDominante.numero} · {p.driveDominante.nome}
              </span>
              <p className="mt-1 text-xs text-mystic-300">{p.driveDominante.descricao}</p>
            </div>
            <div>
              <span className="chip">
                Drive {p.driveSecundario.numero} · {p.driveSecundario.nome}
              </span>
              <p className="mt-1 text-xs text-mystic-300">{p.driveSecundario.descricao}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <h3 className="h-display mb-2 text-lg text-moon">Pontos fortes</h3>
          <ul className="space-y-1 text-sm text-mystic-200">
            {p.pontosFortes.map((f) => (
              <li key={f}>✦ {f}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="h-display mb-2 text-lg text-moon">Pontos de atenção</h3>
          <ul className="space-y-1 text-sm text-mystic-300">
            {p.pontosAtencao.map((f) => (
              <li key={f}>△ {f}</li>
            ))}
          </ul>
          <h3 className="h-display mb-1 mt-4 text-lg text-moon">Estilo de comunicação</h3>
          <p className="text-xs leading-relaxed text-mystic-300">{p.estiloComunicacao}</p>
        </div>
      </section>

      <ChatAgente slug={a.slug} nome={a.nome} />
    </div>
  );
}
