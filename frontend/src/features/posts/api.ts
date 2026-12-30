import type { Etapa, NovoPost, Post } from "./types";

async function pedir<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(`/api${url}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const dados = await r.json().catch(() => null);
  if (!r.ok) {
    throw new Error(dados?.detalhes?.[0]?.mensagem ?? dados?.erro ?? "A API não respondeu");
  }
  return dados as T;
}

export const listarPosts = (mes: string) => pedir<Post[]>(`/posts?mes=${mes}`);
export const criarPost = (post: NovoPost) => pedir<Post>("/posts", "POST", post);
export const mudarEtapa = (id: number, etapa: Etapa) =>
  pedir<Post>(`/posts/${id}/etapa`, "PATCH", { etapa });
export const arquivar = (id: number, arquivado: boolean) =>
  pedir<Post>(`/posts/${id}/arquivado`, "PATCH", { arquivado });
export const listarArquivados = () => pedir<Post[]>("/posts/arquivados");
