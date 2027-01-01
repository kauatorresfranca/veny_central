import { useEffect, useState } from "react";
import { listar } from "./api";
import Painel from "./Painel";
import { PARCERIAS, STATUS, type Influenciador } from "./types";
import "./influenciadores.css";
import { Image } from "lucide-react";

export default function InfluenciadoresPage() {
  const [lista, setLista] = useState<Influenciador[]>([]);
  const [filtro, setFiltro] = useState("todos");
  // undefined = fechado; null = novo; objeto = editando
  const [aberto, setAberto] = useState<Influenciador | null | undefined>(undefined);
  const [erro, setErro] = useState("");

  const carregar = () => listar().then(setLista).catch((e: Error) => setErro(e.message));
  useEffect(() => { carregar(); }, []);

  const visiveis = lista.filter((i) => filtro === "todos" || i.status === filtro);
  const n = (v: number) => v.toLocaleString("pt-BR");

  return (
    <main>
      <header>
        <h1>Influenciadores</h1>
        <button className="principal" onClick={() => setAberto(null)}>Novo influenciador</button>
      </header>
      <div className="filtros">
        {Object.entries({ todos: "Todos", ...STATUS }).map(([v, nome]) => (
          <button key={v} aria-pressed={filtro === v} onClick={() => setFiltro(v)}>
            {nome} <b>{lista.filter((i) => v === "todos" || i.status === v).length}</b>
          </button>
        ))}
      </div>
      {erro && <p role="alert">{erro}</p>}
      <div className="tabela" data-vazio="Os influenciadores aparecerão aqui.">
        <table>
          <thead><tr>{["Nome", "Seguidores", "Status", "Parceria", "Cupom", "Ganhos", "Vendas", ""].map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
          <tbody>
            {visiveis.map((i) => (
              <tr key={i.id}>
                <td><span className="foto"><Image size={18} aria-hidden /></span>
                <span style={{ display: "inline-block", verticalAlign: "middle" }}>{i.nome}<small>@{i.arroba}</small></span></td>
                <td>{i.nome}<small>@{i.arroba}</small></td>
                <td>{n(i.seguidores)}</td>
                <td><span className="selo">{STATUS[i.status]}</span></td>
                <td>{i.tipo_parceria ? PARCERIAS[i.tipo_parceria] : "—"}</td>
                <td>{i.cupom ?? "—"}</td>
                <td>{n(i.seguidores_ganhos)}</td>
                <td>{n(i.vendas)}</td>
                <td><button onClick={() => setAberto(i)}>Editar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {aberto !== undefined && (
        <Painel key={aberto?.id ?? "novo"} item={aberto} onFechar={() => setAberto(undefined)}
          onSalvo={() => { setAberto(undefined); carregar(); }} />
      )}
    </main>
  );
}
