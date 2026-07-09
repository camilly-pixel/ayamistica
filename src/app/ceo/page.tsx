import Link from "next/link";
import { getCeoProfile } from "@/lib/store";
import { EditorCeo } from "@/components/EditorCeo";

export const dynamic = "force-dynamic";

export default async function CeoPage() {
  const perfil = await getCeoProfile();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="h-display text-3xl text-moon">🌙 {perfil.nome} — Contexto de Vida</h1>
        <p className="mt-1 text-sm leading-relaxed text-mystic-400">
          Tudo que está aqui alimenta a consciência da CEO: as pautas dela nascem
          desta história. O perfil abaixo é um <b className="text-gold-400">rascunho
          rico criado como ponto de partida</b> — edite cada seção com a história
          real (experiências, criação, estudos, trabalho, estilo de vida,
          alimentação, pets, rotinas, personalidade...) e salve. A Aya passa a
          usar o novo contexto imediatamente.
        </p>
        <p className="mt-2 text-xs text-mystic-500">
          Painel de personalidade da Aya (DISC · Eneagrama · MBTI):{" "}
          <Link href="/squad/aya" className="text-gold-400 hover:underline">
            /squad/aya →
          </Link>
        </p>
      </header>
      <EditorCeo inicial={perfil} />
    </div>
  );
}
