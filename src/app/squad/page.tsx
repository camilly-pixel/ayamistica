import Link from "next/link";
import { AGENTS, AGENT_BY_SLUG } from "@/lib/agents/definitions";
import { AgentDefinition } from "@/lib/types";

export const dynamic = "force-dynamic";

function CartaoAgente({ a, destaque = false }: { a: AgentDefinition; destaque?: boolean }) {
  return (
    <Link
      href={`/squad/${a.slug}`}
      className={`card block w-64 transition hover:border-gold-500/70 ${
        destaque ? "border-gold-500/50 shadow-goldglow" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="text-4xl">{a.emoji}</div>
        <div>
          <div className="font-semibold" style={{ color: a.cor }}>
            {a.nome}
          </div>
          <div className="text-[11px] leading-tight text-mystic-400">{a.cargo}</div>
        </div>
      </div>
      <div className="mt-2 text-xs italic text-mystic-300">“{a.arquetipo}”</div>
      <div className="mt-2 line-clamp-3 text-xs text-mystic-400">{a.missao}</div>
      <div className="mt-3 flex flex-wrap gap-1">
        <span className="chip !text-[10px]">DISC {a.personalidade.disc.dominante}/{a.personalidade.disc.secundario}</span>
        <span className="chip !text-[10px]">Ene {a.personalidade.eneagrama.tipo}w{a.personalidade.eneagrama.asa}</span>
        <span className="chip !text-[10px]">{a.personalidade.mbti.codigo}</span>
      </div>
    </Link>
  );
}

export default function SquadPage() {
  const ceo = AGENT_BY_SLUG["aya"];
  const senior = AGENT_BY_SLUG["selene"];
  const time = AGENTS.filter((a) => a.reportaPara === "selene");

  return (
    <div className="space-y-8">
      <header>
        <h1 className="h-display text-3xl text-moon">Squad & Organograma</h1>
        <p className="text-sm text-mystic-400">
          Hierarquia real de agência: a Aya desce a visão, a Selene comanda a
          execução, o time entrega. Clique em qualquer agente para ver o painel
          de personalidade completo (DISC · Eneagrama · MBTI).
        </p>
      </header>

      {/* Organograma */}
      <div className="flex flex-col items-center gap-0">
        <CartaoAgente a={ceo} destaque />
        <div className="h-8 w-px bg-mystic-600" />
        <CartaoAgente a={senior} destaque />
        <div className="h-8 w-px bg-mystic-600" />
        <div className="relative flex w-full justify-center">
          <div className="absolute top-0 h-px w-[85%] max-w-5xl bg-mystic-600" />
        </div>
        <div className="mt-0 flex flex-wrap items-stretch justify-center gap-6 pt-8">
          {time.map((a) => (
            <div key={a.slug} className="flex flex-col items-center">
              <div className="-mt-8 h-8 w-px bg-mystic-600" />
              <CartaoAgente a={a} />
            </div>
          ))}
        </div>
      </div>

      {/* Fluxo */}
      <section className="card">
        <h2 className="h-display mb-3 text-xl text-moon">O Fluxo de Trabalho</h2>
        <ol className="grid gap-2 text-sm text-mystic-200 md:grid-cols-2">
          <li>1. 🌙 <b>Aya</b> define a pauta (a ideia que desceu)</li>
          <li>2. 🌒 <b>Selene</b> traduz em estratégia prática — pode mudar o ângulo</li>
          <li>3. 🐞☀️ <b>Joaninha + Ravi</b> escrevem 2 versões (Yin e Yang)</li>
          <li>4. 🌒 <b>Selene</b> escolhe a melhor copy (com justificativa)</li>
          <li>5. 🎨 <b>Íris</b> cria a peça (brief, cores, referências)</li>
          <li>6. 🌒 <b>Selene</b> revisa e aprova (ou devolve)</li>
          <li>7. 📅 <b>Luan</b> agenda e publica no Instagram</li>
          <li>8. 🔭 <b>Órion</b> coleta métricas e insights</li>
          <li className="md:col-span-2">
            9. 🌒🔭 <b>Selene + Órion</b> planejam os próximos posts — loop contínuo de melhoria
          </li>
        </ol>
      </section>
    </div>
  );
}
