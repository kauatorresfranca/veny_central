import type { Influenciador } from "./types";

async function pedir<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(`/api/influenciadores${url}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error("Não deu certo. Confira os dados (esse @ já existe?)");
  return r.json();
}

export const listar = () => pedir<Influenciador[]>("");
export const salvar = (dados: Omit<Influenciador, "id">, id?: number) =>
  pedir<Influenciador>(id ? `/${id}` : "", id ? "PUT" : "POST", dados);
