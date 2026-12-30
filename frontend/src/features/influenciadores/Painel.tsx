import { useState, type FormEvent } from "react";
import { salvar } from "./api";
import { PARCERIAS, STATUS, type Influenciador } from "./types";

type Props = { item: Influenciador | null; onSalvo: () => void; onFechar: () => void };

export default function Painel({ item, onSalvo, onFechar }: Props) {
  const [status, setStatus] = useState(item?.status ?? "ideia");
  const [tipo, setTipo] = useState<string>(item?.tipo_parceria ?? "");
  const [erro, setErro] = useState("");
  const exigeTipo = status === "proximo_envio" || status === "parceria_ativa";

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      await salvar({
        nome: f.nome, arroba: f.arroba, status,
        tipo_parceria: (tipo || null) as Influenciador["tipo_parceria"],
        valor_centavos: f.valor ? Math.round(Number(f.valor) * 100) : null,
        seguidores: Number(f.seguidores), seguidores_ganhos: Number(f.ganhos), vendas: Number(f.vendas),
        cupom: f.cupom || null, observacoes: f.observacoes || null,
      }, item?.id);
      onSalvo();
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  const numero = (name: string, rotulo: string, valor: number | string, step = 1) => (
    <label>{rotulo}<input name={name} type="number" min={0} step={step} defaultValue={valor} /></label>
  );

  return (
    <aside className="painel" onKeyDown={(e) => e.key === "Escape" && onFechar()}>
      <form onSubmit={enviar}>
        <div className="painel-topo">
          <h2>{item ? "Editar" : "Novo influenciador"}</h2>
          <button type="button" onClick={onFechar}>Fechar</button>
        </div>
        <label>Nome<input name="nome" required autoFocus defaultValue={item?.nome} /></label>
        <label>@ do perfil<input name="arroba" required defaultValue={item?.arroba} /></label>
        {numero("seguidores", "Seguidores", item?.seguidores ?? 0)}
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value as Influenciador["status"])}>
            {Object.entries(STATUS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
        <label>Parceria
          <select value={tipo} required={exigeTipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">A definir</option>
            {Object.entries(PARCERIAS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
        {tipo === "valor_fixo" &&
          numero("valor", "Valor (R$)", item?.valor_centavos ? item.valor_centavos / 100 : "", 0.01)}
        <label>Cupom<input name="cupom" defaultValue={item?.cupom ?? ""} /></label>
        {numero("ganhos", "Seguidores que ganhamos", item?.seguidores_ganhos ?? 0)}
        {numero("vendas", "Vendas (quantidade)", item?.vendas ?? 0)}
        <label>Observações<input name="observacoes" defaultValue={item?.observacoes ?? ""} /></label>
        <button className="principal">Salvar</button>
        <p role="alert">{erro}</p>
      </form>
    </aside>
  );
}
