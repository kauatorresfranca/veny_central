import { useEffect, useState, type FormEvent } from "react";
import Modal from "../../components/Modal";
import { pedir, rotulo, type Item, type Pedido } from "./api";
import "./estoque.css";

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [itens, setItens] = useState<Item[]>([]);
  const [carrinho, setCarrinho] = useState<{ item: Item; quantidade: number }[]>([]);
  const [cliente, setCliente] = useState("");
  const [criando, setCriando] = useState(false);
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");

const [clientes, setClientes] = useState<{ id: number; nome: string }[]>([]);
useEffect(() => { fetch("/api/clientes").then((r) => r.json()).then(setClientes); }, []);

  const carregar = () => Promise.all([pedir<Pedido[]>("/pedidos"), pedir<Item[]>("/itens")])
    .then(([p, i]) => { setPedidos(p); setItens(i.filter((x) => x.tipo === "produto")); })
    .catch((e: Error) => setErro(e.message));
  useEffect(() => { carregar(); }, []);

  function adicionar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const item = itens.find((i) => i.id === Number(f.get("item")));
    if (item) setCarrinho([...carrinho, { item, quantidade: Number(f.get("quantidade")) }]);
  }

  async function executar(acao: () => Promise<unknown>) {
    try { await acao(); setErro(""); await carregar(); }
    catch (e) { setErro((e as Error).message); }
  }

  const finalizar = () => executar(async () => {
    await pedir("/pedidos", "POST", {
      cliente_id: Number(cliente), produtos: carrinho.map((c) => ({ item_id: c.item.id, quantidade: c.quantidade })),
    });
    setCarrinho([]); setCliente(""); setCriando(false);
  });

  const status = (id: number, novo: string) =>
    executar(() => pedir(`/pedidos/${id}/status`, "PATCH", { status: novo }));

  return (
    <main>
      <header>
        <h1>Pedidos</h1>
        <button className="principal" onClick={() => setCriando(true)}>Novo pedido</button>
      </header>
      <div className="linha">
        <select aria-label="Cliente" value={cliente} onChange={(e) => setCliente(e.target.value)}>
        <option value="">Escolha o cliente</option>
        {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <input type="search" placeholder="Buscar cliente" aria-label="Buscar cliente" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      {erro && !criando && <p role="alert">{erro}</p>}
      <div className="tabela" data-vazio="Nenhum pedido registrado ainda.">
        <table>
          <tbody>
            {pedidos.filter((p) => p.cliente.toLowerCase().includes(busca.toLowerCase())).map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>{p.cliente}</td>
                <td>{new Date(p.criado_em).toLocaleDateString("pt-BR")}</td>
                <td><span className="selo">{p.status}</span></td>
                <td>
                  {p.status === "novo" && <button onClick={() => status(p.id, "enviado")}>Marcar enviado</button>}{" "}
                  {p.status !== "cancelado" && <button onClick={() => status(p.id, "cancelado")}>Cancelar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {criando && (
        <Modal titulo="Novo pedido" onFechar={() => setCriando(false)}>
          <form onSubmit={adicionar}>
            <input placeholder="Cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} />
            <select name="item" required aria-label="Produto">
              <option value="">Escolha o produto</option>
              {itens.map((i) => <option key={i.id} value={i.id}>{rotulo(i)} ({i.quantidade})</option>)}
            </select>
            <input name="quantidade" type="number" min={1} defaultValue={1} aria-label="Quantidade" />
            <button>Adicionar produto</button>
            {carrinho.map((c, n) => (
              <button type="button" key={n} title="Remover" onClick={() => setCarrinho(carrinho.filter((_, x) => x !== n))}>
                {c.quantidade}× {rotulo(c.item)} ✕
              </button>
            ))}
            <button type="button" className="principal" disabled={!cliente || !carrinho.length} onClick={finalizar}>
              Finalizar pedido
            </button>
            <p role="alert">{erro}</p>
          </form>
        </Modal>
      )}
    </main>
  );
}
