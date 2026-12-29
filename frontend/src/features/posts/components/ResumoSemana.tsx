import { SITUACOES } from "../constants";
import type { Post } from "../types";

export default function ResumoSemana({ posts }: { posts: Post[] }) {
  return (
    <ul className="resumo">
      {Object.entries(SITUACOES).map(([chave, nome]) => (
        <li key={chave}>
          <b>{posts.filter((p) => p.situacao === chave).length}</b>
          {nome}
        </li>
      ))}
    </ul>
  );
}
