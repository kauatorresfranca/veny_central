import type { ETAPAS, FORMATOS, SITUACOES } from "./constants";

export type Etapa = keyof typeof ETAPAS;
export type Formato = keyof typeof FORMATOS;
export type Situacao = keyof typeof SITUACOES;

export type NovoPost = {
  titulo: string;
  formato: Formato;
  midia: "foto" | "video";
  data_publicacao: string;
  prazo: string;
};

export type Post = NovoPost & { id: number; etapa: Etapa; situacao: Situacao };
