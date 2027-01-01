import { useState, type FormEvent } from "react";
import Modal from "../../components/Modal";
import { pedir, type Item } from "./api";

type Props = { produto?: Item; categorias: string[]; onSalvo: () => void; onFechar: () => void };

export default function Cadastro({ produto, categorias, onSalvo, onFechar }: Props) {
  const [variacoes, setVariacoes] = useState(
    Object.keys(produto?.opcoes ?? {}).map((nome) => ({ nome, valores: "" })));
  const [tipo, setTipo] = useState("produto");
  const [erro, setErro] = useState("");

  const mudar = (n: number, campo: "nome" | "valores", valor: string) =>
    setVariacoes(variacoes.map((v, i) => (i === n ? { ...v, [campo]: valor } : v)));

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const dados = {
      minimo: Number(f.minimo || 0),
      por_pedido: Number(f.por_pedido || 0),
      variacoes: variacoes.map((v) => ({
        nome: v.nome.trim(),
        valores: [...new Set(v.valores.split(",").map((x) => x.trim()).filter(Boolean))],
      })),
    };
    try {
      if (produto) await pedir(`/produtos/${produto.produto_id}/variantes`, "POST", dados);
      else await pedir("/produtos", "POST", { ...dados, nome: f.nome, categoria: f.categoria, tipo });
      onSalvo();
    } catch (err) { setErro((err as Error).message); }
  }

  return (
    <Modal titulo={produto ? "Novas variantes" : "Novo produto"} onFechar={onFechar}>
      <form onSubmit={enviar}>
        {!produto && (
          <>
            <input name="nome" placeholder="Nome do produto" required autoFocus />
            <input name="categoria" placeholder="Categoria (Camisas, Embalagens...)" list="categorias" required />
            <datalist id="categorias">{categorias.map((c) => <option key={c} value={c} />)}</datalist>
            <select aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="produto">Produto à venda</option>
              <option value="insumo">Insumo (embalagem, panfleto)</option>
            </select>
          </>
        )}
        {variacoes.map((v, n) => (
          <div key={n} className="variacao">
            <input placeholder="Variação (ex.: Cor)" required disabled={!!produto} value={v.nome} onChange={(e) => mudar(n, "nome", e.target.value)} />
            <input placeholder="Preta, Branca" required value={v.valores} onChange={(e) => mudar(n, "valores", e.target.value)} />
            {!produto && (
              <button type="button" aria-label="Remover variação"
                onClick={() => setVariacoes(variacoes.filter((_, i) => i !== n))}>✕</button>
            )}
          </div>
        ))}
        {!produto && variacoes.length < 3 && (
          <button type="button" onClick={() => setVariacoes([...variacoes, { nome: "", valores: "" }])}>
            + Variação (opcional)
          </button>
        )}
        <details className="avancado">
          <summary>Mais opções (opcional)</summary>
          <label>Avisar quando chegar em<input name="minimo" type="number" min={0} placeholder="0" /></label>
          {!produto && tipo === "insumo" && (
            <label>Quantos saem a cada pedido<input name="por_pedido" type="number" min={0} placeholder="0" /></label>
          )}
        </details>
        <button className="principal">Salvar</button>
        <p role="alert">{erro}</p>
      </form>
    </Modal>
  );
}
