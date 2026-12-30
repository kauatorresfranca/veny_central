export const STATUS = { a_fazer: "A fazer", fazendo: "Fazendo", concluida: "Concluída" } as const;
export const PRIORIDADES = { baixa: "Baixa", media: "Média", alta: "Alta" } as const;

export type Tarefa = {
  id: number; titulo: string; descricao: string | null; responsavel: string | null;
  prioridade: keyof typeof PRIORIDADES; status: keyof typeof STATUS; prazo: string | null;
};

async function pedir(url: string, method = "GET", body?: unknown) {
  const r = await fetch(`/api/tarefas${url}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const e = await r.json().catch(() => null);
    throw new Error(e?.detalhes?.[0]?.mensagem ?? e?.erro ?? "A API não respondeu");
  }
  return r.status === 204 ? null : r.json();
}

export const listar = (): Promise<Tarefa[]> => pedir("");
export const salvar = (dados: Omit<Tarefa, "id">, id?: number) =>
  pedir(id ? `/${id}` : "", id ? "PUT" : "POST", dados);
export const mover = (id: number, status: Tarefa["status"]) => pedir(`/${id}/status`, "PATCH", { status });
export const excluir = (id: number) => pedir(`/${id}`, "DELETE");
