import { iso } from "../../../lib/dates";
import type { Etapa, Post } from "../types";
import PostCard from "./PostCard";

type Props = {
  dia: Date;
  posts: Post[];
  onMudarEtapa: (id: number, etapa: Etapa) => void;
  onNovo: () => void;
};

export default function DiaColuna({ dia, posts, onMudarEtapa, onNovo }: Props) {
  const data = iso(dia);
  const hoje = iso(new Date());
  return (
    <section className={data === hoje ? "dia hoje" : data < hoje ? "dia passado" : "dia"}>
      <h2>
        <span>{dia.toLocaleDateString("pt-BR", { weekday: "short" })}</span>
        <b>{dia.getDate()}</b>
      </h2>
      {posts.map((p) => <PostCard key={p.id} post={p} onMudarEtapa={onMudarEtapa} />)}
      {data >= hoje && (
        <button className="adicionar" onClick={onNovo} aria-label={`Novo post em ${data}`}>+</button>
      )}
    </section>
  );
}
