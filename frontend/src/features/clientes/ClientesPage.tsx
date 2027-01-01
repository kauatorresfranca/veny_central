import { useEffect, useState, type FormEvent } from "react";
import Modal from "../../components/Modal";

type Cliente = { id: number; nome: string; telefone: string | null; cidade: string | null; pedidos: number };

export default function ClientesPage() {
  const [lista, setLista] = useState<Cliente[]>([]);
  const [aberto, setAberto] = useState<Cliente | null | undefined>(undefined);
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");

  const carregar = () => fetch("/api/clientes")
    .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
    .then(setLista)
    .catch(() => setErro("Não consegui carregar os clientes"));
  useEffect(() => { carregar(); }, []);

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const r = await fetch(aberto ? `/api/clientes/${aberto.id}` : "/api/clientes", {
      method: aberto ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: f.nome, telefone: f.telefone || null, cidade: f.cidade || null }),
    });
    if (!r.ok) return setErro("Não consegui salvar");
    setAberto(undefined); setErro(""); carregar();
  }

  const visiveis = lista.filter((c) =>
    `${c.nome} ${c.telefone ?? ""} ${c.cidade ?? ""}`.toLowerCase().includes(busca.toLowerCase()));

  return (
    <main>
      <header>
        <h1>Clientes</h1>
        <button className="principal" onClick={() => setAberto(null)}>Novo cliente</button>
      </header>
      <div className="linha">
        <input type="search" placeholder="Buscar cliente" aria-label="Buscar cliente" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      {erro && <p role="alert">{erro}</p>}
      <div className="tabela produtos" data-vazio="Nenhum cliente cadastrado ainda.">
        <table>
          <tbody>
            {visiveis.map((c) => (
              <tr key={c.id} onClick={() => setAberto(c)}>
                <td><span className="foto">{c.nome[0]?.toUpperCase()}</span><button className="nome">{c.nome}</button></td>
                <td>{c.telefone ?? "—"}</td>
                <td>{c.cidade ?? "—"}</td>
                <td>{c.pedidos} {c.pedidos === 1 ? "pedido" : "pedidos"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {aberto !== undefined && (
        <Modal titulo={aberto ? "Editar cliente" : "Novo cliente"} onFechar={() => setAberto(undefined)}>
          <form onSubmit={salvar}>
            <input name="nome" placeholder="Nome" required autoFocus defaultValue={aberto?.nome} />
            <input name="telefone" placeholder="Telefone (opcional)" defaultValue={aberto?.telefone ?? ""} />
            <input name="cidade" placeholder="Cidade (opcional)" defaultValue={aberto?.cidade ?? ""} />
            <button className="principal">Salvar</button>
            <p role="alert">{erro}</p>
          </form>
        </Modal>
      )}
    </main>
  );
}
