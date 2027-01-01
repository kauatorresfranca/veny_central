export type Item = {
  id: number; produto_id: number; nome: string; categoria: string; tipo: "produto" | "insumo";
  opcoes: Record<string, string>; quantidade: number; minimo: number;
};
export type Pedido = { id: number; cliente: string; status: "novo" | "enviado" | "cancelado"; criado_em: string };

export const variacao = (i: Item) => Object.values(i.opcoes).join(" · ") || "Única";
export const rotulo = (i: Item) => [i.nome, ...Object.values(i.opcoes)].join(" · ");

export async function pedir<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(`/api/estoque${url}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const dados = await r.json().catch(() => null);
  if (!r.ok) throw new Error(dados?.erro ?? "A API não respondeu");
  return dados as T;
}
