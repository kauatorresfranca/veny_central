import { useState, type FormEvent } from "react";
import { iso } from "../../lib/dates";
import { excluir, PRIORIDADES, salvar, STATUS, type Tarefa } from "./api";

type Props = { item: Tarefa | null; onSalvo: () => void; onFechar: () => void };

export default function Painel({ item, onSalvo, onFechar }: Props) {
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(false);

  async function executar(acao: () => Promise<unknown>) {
    try { await acao(); onSalvo(); }
    catch (e) { setErro((e as Error).message); }
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    executar(() => salvar({
      titulo: f.titulo,
      descricao: f.descricao || null,
      responsavel: f.responsavel || null,
      prioridade: f.prioridade as Tarefa["prioridade"],
      status: f.status as Tarefa["status"],
      prazo: f.prazo || null,
    }, item?.id));
  }

  const opcoes = (o: Record<string, string>) =>
    Object.entries(o).map(([v, n]) => <option key={v} value={v}>{n}</option>);

  return (
    <aside className="painel" onKeyDown={(e) => e.key === "Escape" && onFechar()}>
      <form onSubmit={enviar}>
        <div className="painel-topo">
          <h2>{item ? "Editar tarefa" : "Nova tarefa"}</h2>
          <button type="button" onClick={onFechar}>Fechar</button>
        </div>
        <label>Título<input name="titulo" required autoFocus defaultValue={item?.titulo} /></label>
        <label>Descrição<input name="descricao" defaultValue={item?.descricao ?? ""} /></label>
        <label>Responsável<input name="responsavel" defaultValue={item?.responsavel ?? ""} /></label>
        <label>Prioridade<select name="prioridade" defaultValue={item?.prioridade ?? "media"}>{opcoes(PRIORIDADES)}</select></label>
        <label>Status<select name="status" defaultValue={item?.status ?? "a_fazer"}>{opcoes(STATUS)}</select></label>
        <label>Prazo<input name="prazo" type="date" min={item ? undefined : iso(new Date())} defaultValue={item?.prazo ?? ""} /></label>
        <button className="principal">Salvar</button>
        {item && (
          <button type="button"
            onClick={() => confirmando ? executar(() => excluir(item.id)) : setConfirmando(true)}>
            {confirmando ? "Clique de novo para excluir" : "Excluir tarefa"}
          </button>
        )}
        <p role="alert">{erro}</p>
      </form>
    </aside>
  );
}
