import { FORMATOS, SITUACOES } from "../constants";
import type { Formato, Post, Situacao } from "../types";
import "./filtros.css";

export type Filtro = { situacao: Situacao | "todos" | "pendentes"; formato: Formato | "todos" };

const PENDENTES: Situacao[] = ["atrasado", "atencao", "com_folga"];
const OPCOES = { todos: "Todos", pendentes: "Pendentes", ...SITUACOES };

export function filtrar(posts: Post[], { situacao, formato }: Filtro) {
  return posts.filter((p) =>
    (formato === "todos" || p.formato === formato) &&
    (situacao === "todos" ||
      (situacao === "pendentes" ? PENDENTES.includes(p.situacao) : p.situacao === situacao)));
}

type Props = { posts: Post[]; filtro: Filtro; onMudar: (f: Filtro) => void };

export default function Filtros({ posts, filtro, onMudar }: Props) {
  return (
    <div className="filtros">
      {(Object.keys(OPCOES) as Filtro["situacao"][]).map((s) => (
        <button key={s} aria-pressed={filtro.situacao === s} onClick={() => onMudar({ ...filtro, situacao: s })}>
          {OPCOES[s]} <b>{filtrar(posts, { ...filtro, situacao: s }).length}</b>
        </button>
      ))}
      <select aria-label="Formato" value={filtro.formato}
        onChange={(e) => onMudar({ ...filtro, formato: e.target.value as Filtro["formato"] })}>
        <option value="todos">Todos os formatos</option>
        {Object.entries(FORMATOS).map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
      </select>
    </div>
  );
}
