import { Calendar, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { iso } from "../../lib/dates";
import { listar, mover, PRIORIDADES, STATUS, type Tarefa } from "./api";
import Painel from "./Painel";
import "./tarefas.css";

export default function TarefasPage() {
  const [lista, setLista] = useState<Tarefa[]>([]);
  const [aberta, setAberta] = useState<Tarefa | null | undefined>(undefined);
  const [busca, setBusca] = useState("");
  const [prioridade, setPrioridade] = useState("");
  const [sobre, setSobre] = useState("");
  const [erro, setErro] = useState("");
  const hoje = iso(new Date());

  const carregar = () => listar().then(setLista).catch((e: Error) => setErro(e.message));
  useEffect(() => { carregar(); }, []);

  async function soltar(id: number, status: Tarefa["status"]) {
    setSobre("");
    try { await mover(id, status); await carregar(); }
    catch (e) { setErro((e as Error).message); }
  }

  const visiveis = lista.filter((t) =>
    (!prioridade || t.prioridade === prioridade) &&
    `${t.titulo} ${t.responsavel ?? ""}`.toLowerCase().includes(busca.toLowerCase()));
  const feitas = lista.filter((t) => t.status === "concluida").length;

  return (
    <main>
      <header>
        <div>
          <h1>Tarefas</h1>
          <p className="progresso">
            <progress value={feitas} max={lista.length || 1} /> {feitas} de {lista.length} concluídas
          </p>
        </div>
        <button className="principal" onClick={() => setAberta(null)}><Plus size={16} aria-hidden /> Nova tarefa</button>
      </header>
      <div className="linha">
        <input type="search" placeholder="Buscar por título ou responsável" aria-label="Buscar tarefa" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select aria-label="Prioridade" value={prioridade} onChange={(e) => setPrioridade(e.target.value)}>
          <option value="">Todas as prioridades</option>
          {Object.entries(PRIORIDADES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
        </select>
      </div>
      {erro && <p role="alert">{erro}</p>}
      <div className="quadro">
        {(Object.keys(STATUS) as Tarefa["status"][]).map((s) => {
          const itens = visiveis.filter((t) => t.status === s);
          return (
            <section key={s} className={sobre === s ? "dia alvo" : "dia"}
              onDragOver={(e) => { e.preventDefault(); setSobre(s); }}
              onDragLeave={() => setSobre("")}
              onDrop={(e) => soltar(Number(e.dataTransfer.getData("id")), s)}>
              <h2><span className={`ponto ${s}`}>{STATUS[s]}</span><b>{itens.length}</b></h2>
              {itens.length === 0 && <p className="vazio">Nenhuma tarefa aqui.</p>}
              {itens.map((t) => {
                const atrasada = t.prazo && t.prazo < hoje && s !== "concluida";
                return (
                  <button key={t.id} className="card tarefa" draggable
                    onDragStart={(e) => e.dataTransfer.setData("id", String(t.id))}
                    onClick={() => setAberta(t)}>
                    <span className={`prio ${t.prioridade}`}>{PRIORIDADES[t.prioridade]}</span>
                    <strong>{t.titulo}</strong>
                    {t.descricao && <small className="descricao">{t.descricao}</small>}
                    <span className="rodape">
                      {t.prazo
                        ? <small className={atrasada ? "atrasada" : ""}><Calendar size={13} aria-hidden /> {t.prazo.slice(5).split("-").reverse().join("/")}{atrasada && " · atrasada"}</small>
                        : <small>Sem prazo</small>}
                      {t.responsavel && <span className="avatar" title={t.responsavel}>{t.responsavel[0].toUpperCase()}</span>}
                    </span>
                  </button>
                );
              })}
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
