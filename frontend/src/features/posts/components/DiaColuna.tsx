import { iso } from "../../../lib/dates";
import type { Post } from "../types";
import PostCard, { type AcoesPost } from "./PostCard";

type Props = AcoesPost & { dia: Date; posts: Post[]; onNovo: () => void };

export default function DiaColuna({ dia, posts, onNovo, ...acoes }: Props) {
  const data = iso(dia);
  const hoje = iso(new Date());
  return (
    <section className={data === hoje ? "dia hoje" : data < hoje ? "dia passado" : "dia"}>
      <h2>
        <span>{dia.toLocaleDateString("pt-BR", { weekday: "short" })}</span>
        <b>{dia.getDate()}</b>
      </h2>
      {posts.map((p) => <PostCard key={p.id} post={p} {...acoes} />)}
      {data >= hoje && (
        <button className="adicionar" onClick={onNovo} aria-label={`Novo post em ${data}`}>+</button>
      )}
    </section>
  );
}
