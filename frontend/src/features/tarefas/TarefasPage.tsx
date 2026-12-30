import { useEffect, useState } from "react";
import { iso } from "../../lib/dates";
import { listar, mover, PRIORIDADES, STATUS, type Tarefa } from "./api";
import Painel from "./Painel";
import "./tarefas.css";

export default function TarefasPage() {
  const [lista, setLista] = useState<Tarefa[]>([]);
  const [aberta, setAberta] = useState<Tarefa | null | undefined>(undefined);
  const [erro, setErro] = useState("");
  const hoje = iso(new Date());

  const carregar = () => listar().then(setLista).catch((e: Error) => setErro(e.message));
  useEffect(() => { carregar(); }, []);

  async function soltar(id: number, status: Tarefa["status"]) {
    try { await mover(id, status); await carregar(); }
    catch (e) { setErro((e as Error).message); }
  }

  return (
    <main>
      <header>
        <h1>Tarefas</h1>
        <button className="principal" onClick={() => setAberta(null)}>Nova tarefa</button>
      </header>
      {erro && <p role="alert">{erro}</p>}
      <div className="quadro">
        {(Object.keys(STATUS) as Tarefa["status"][]).map((s) => {
          const itens = lista.filter((t) => t.status === s);
          return (
            <section key={s} className="dia" onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => soltar(Number(e.dataTransfer.getData("id")), s)}>
              <h2><span>{STATUS[s]}</span><b>{itens.length}</b></h2>
              {itens.map((t) => (
                <button key={t.id} className="card tarefa" draggable
                  onDragStart={(e) => e.dataTransfer.setData("id", String(t.id))}
                  onClick={() => setAberta(t)}>
                  <strong>{t.titulo}</strong>
                  <small>
                    {PRIORIDADES[t.prioridade]}
                    {t.responsavel && ` · ${t.responsavel}`}
                    {t.prazo && ` · ${t.prazo.split("-").reverse().join("/")}`}
                  </small>
                  {t.prazo && t.prazo < hoje && s !== "concluida" && <span className="selo atrasado">Atrasada</span>}
                </button>
              ))}
            </section>
          );
        })}
      </div>
      {aberta !== undefined && (
        <Painel key={aberta?.id ?? "nova"} item={aberta} onFechar={() => setAberta(undefined)}
          onSalvo={() => { setAberta(undefined); carregar(); }} />
      )}
    </main>
  );
}
