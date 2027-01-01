import { Image } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { pedir, variacao, type Item } from "./api";
import Cadastro from "./Cadastro";
import "./estoque.css";

export default function EstoquePage() {
  const [itens, setItens] = useState<Item[]>([]);
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [cadastrando, setCadastrando] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = () => pedir<Item[]>("/itens").then(setItens).catch((e: Error) => setErro(e.message));
  useEffect(() => { carregar(); }, []);

  const aberto = Number(params.get("produto"));
  const variantes = itens.filter((i) => i.produto_id === aberto);
  const produto = variantes[0];
  const categorias = [...new Set(itens.map((i) => i.categoria))];
  const lista = [...new Map(itens.map((i) => [i.produto_id, i])).values()].filter((p) =>
    (!categoria || p.categoria === categoria) && p.nome.toLowerCase().includes(busca.toLowerCase()));

  // junto dos outros useState
const [ultimo, setUltimo] = useState<{ id: number; q: number } | null>(null);

// troca a função ajustar por estas duas
async function lancar(id: number, q: number) {
  try {
    await pedir(`/itens/${id}/ajuste`, "POST", { quantidade: q });
    setErro(""); await carregar(); return true;
  } catch (err) { setErro((err as Error).message); return false; }
}

async function ajustar(e: FormEvent<HTMLFormElement>, id: number) {
  e.preventDefault();
  const form = e.currentTarget;
  const q = Number(new FormData(form).get("q"));
  if (await lancar(id, q)) { form.reset(); setUltimo({ id, q }); }
}

{ultimo && (
  <div className="desfazer" role="status">
    Estoque atualizado
    <button onClick={async () => { if (await lancar(ultimo.id, -ultimo.q)) setUltimo(null); }}>Desfazer</button>
  </div>
)}
  return (
    <main>
      <header>
        <h1>{produto ? produto.nome : "Estoque"}</h1>
        <div className="acoes">
          {produto && <button onClick={() => setParams({})}>‹ Voltar</button>}
          <button className="principal" onClick={() => setCadastrando(true)}>
            {produto ? "Novas variantes" : "Novo produto"}
          </button>
        </div>
      </header>
      {erro && <p role="alert">{erro}</p>}

      {!produto && (
        <div className="linha">
          <input type="search" placeholder="Buscar produto" aria-label="Buscar produto" value={busca} onChange={(e) => setBusca(e.target.value)} />
          <select aria-label="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categorias.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      )}

      <div className={produto ? "tabela" : "tabela produtos"} data-vazio="Nenhum produto cadastrado ainda.">
        <table>
          <tbody>
            {produto
              ? variantes.map((v) => (
                <tr key={v.id}>
                  <td>{variacao(v)}</td>
                  <td>{v.quantidade} un. {v.quantidade <= v.minimo && <span className="selo atrasado">Repor</span>}</td>
                  <td>
                    <form className="ajuste" onSubmit={(e) => ajustar(e, v.id)}>
                      <input name="q" type="number" placeholder="+10 ou -1" required aria-label={`Entrada ou saída de ${variacao(v)}`} />
                      <button>Aplicar</button>
                    </form>
                  </td>
                </tr>
              ))
              : lista.map((p) => {
                const grupo = itens.filter((i) => i.produto_id === p.produto_id);
                return (
                  <tr key={p.produto_id} onClick={() => setParams({ produto: String(p.produto_id) })}>
                    <td>
                      <span className="foto"><Image size={18} aria-hidden /></span>
                      <button className="nome">{p.nome}</button>
                    </td>
                    <td>{grupo.reduce((s, i) => s + i.quantidade, 0)} un.</td>
                    <td>{grupo.length} {grupo.length === 1 ? "variante" : "variantes"}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {cadastrando && (
        <Cadastro produto={produto} categorias={categorias} onFechar={() => setCadastrando(false)}
          onSalvo={() => { setCadastrando(false); carregar(); }} />
      )}
    </main>
  );
}
