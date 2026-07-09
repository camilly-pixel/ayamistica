// ── Tipos centrais do Portal Ayamística ──────────────────────────────────

export type AgentSlug =
  | "aya"
  | "selene"
  | "joaninha"
  | "ravi"
  | "iris"
  | "luan"
  | "orion";

export type PipelineStatus =
  | "pauta"            // CEO definiu a pauta
  | "estrategia"       // Social Media Senior traduziu para estratégia prática
  | "copy"             // Copywriters escrevendo as 2 versões
  | "escolha_copy"     // Senior escolhendo a melhor cópia
  | "design"           // Designer criando a peça
  | "revisao"          // Senior revisando a peça final
  | "aprovado"         // Aprovado, pronto para agendar
  | "agendado"         // Agendado no Instagram
  | "publicado"        // Publicado
  | "analisado";       // Métricas coletadas e analisadas

export const PIPELINE_ORDER: PipelineStatus[] = [
  "pauta",
  "estrategia",
  "copy",
  "escolha_copy",
  "design",
  "revisao",
  "aprovado",
  "agendado",
  "publicado",
  "analisado",
];

export const PIPELINE_LABELS: Record<PipelineStatus, string> = {
  pauta: "Pauta (CEO)",
  estrategia: "Estratégia",
  copy: "Copywriting",
  escolha_copy: "Escolha da Copy",
  design: "Design",
  revisao: "Revisão Final",
  aprovado: "Aprovado",
  agendado: "Agendado",
  publicado: "Publicado",
  analisado: "Analisado",
};

export interface DiscProfile {
  d: number; // 0-100
  i: number;
  s: number;
  c: number;
  dominante: "D" | "I" | "S" | "C";
  secundario: "D" | "I" | "S" | "C";
  descricao: string;
}

export interface EnneagramProfile {
  tipo: number;          // 1-9
  asa: number;
  nome: string;          // ex.: "O Individualista"
  medoBasico: string;
  desejoBasico: string;
  nivelSaude: "saudavel" | "medio" | "estressado";
  descricao: string;
}

export interface MbtiProfile {
  codigo: string;        // ex.: "INFJ"
  apelido: string;       // ex.: "A Advogada"
  dimensoes: { EI: string; SN: string; TF: string; JP: string };
  descricao: string;
}

export interface AgentPersonality {
  disc: DiscProfile;
  eneagrama: EnneagramProfile;
  mbti: MbtiProfile;
  driveDominante: { numero: number; nome: string; descricao: string };
  driveSecundario: { numero: number; nome: string; descricao: string };
  pontosFortes: string[];
  pontosAtencao: string[];
  estiloComunicacao: string;
}

export interface AgentDefinition {
  slug: AgentSlug;
  nome: string;
  papel: string;
  cargo: string;
  emoji: string;
  arquetipo: string;
  missao: string;
  reportaPara: AgentSlug | null;
  personalidade: AgentPersonality;
  systemPrompt: string;
  cor: string; // cor de destaque no portal
}

export interface CopyVersion {
  id?: string;
  content_id?: string;
  autor: AgentSlug;
  polaridade: "yin" | "yang";
  headline: string;
  corpo: string;
  cta: string;
  hashtags: string[];
  racional: string;
}

export interface ContentItem {
  id: string;
  titulo: string;
  pauta: string;
  status: PipelineStatus;
  formato: "carrossel" | "video" | "imagem" | "story";
  estrategia: {
    angulo?: string;
    hook?: string;
    faseLua?: string;
    perfilAlvo?: string;
    driveAlvo?: string;
    schwartzCanal?: string;
    racional?: string;
  } | null;
  copies: CopyVersion[];
  copyEscolhida: "yin" | "yang" | null;
  racionalEscolha: string | null;
  design: {
    conceito?: string;
    paleta?: { cor: string; significado: string }[];
    tipografia?: string;
    layout?: string;
    slides?: { numero: number; visual: string; texto: string }[];
    racional?: string;
  } | null;
  revisao: { aprovado: boolean; feedback: string } | null;
  agendadoPara: string | null;
  publicadoEm: string | null;
  analise: {
    resumo?: string;
    insights?: string[];
    proximosPassos?: string[];
    metricas?: PostMetrics;
  } | null;
  criadoEm: string;
}

export interface PostMetrics {
  alcance: number;
  impressoes: number;
  curtidas: number;
  comentarios: number;
  salvamentos: number;
  compartilhamentos: number;
  novosSeguidores: number;
  taxaEngajamento: number;
}

export interface PipelineEvent {
  id: string;
  content_id: string;
  agente: AgentSlug | "humano";
  de: PipelineStatus | null;
  para: PipelineStatus;
  decisao: string;
  racional: string;
  criadoEm: string;
}

export interface Goal {
  id: string;
  alvoSeguidores: number;
  seguidoresAtuais: number;
  inicio: string;
  prazo: string;
  status: "ativa" | "concluida";
}
