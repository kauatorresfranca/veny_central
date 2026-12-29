import { iso } from "../../../lib/dates";
import type { Etapa, Post } from "../types";
import PostCard from "./PostCard";

type Props = { dia: Date; posts: Post[]; onMudarEtapa: (id: number, etapa: Etapa) => void };

export default function DiaColuna({ dia, posts, onMudarEtapa }: Props) {
  return (
    <section className={iso(dia) === iso(new Date()) ? "dia hoje" : "dia"}>
      <h2>
        <span>{dia.toLocaleDateString("pt-BR", { weekday: "short" })}</span>
        {dia.getDate()}
      </h2>
      {posts.length === 0 && <p className="vazio">Sem post</p>}
      {posts.map((p) => <PostCard key={p.id} post={p} onMudarEtapa={onMudarEtapa} />)}
    </section>
  );
}
