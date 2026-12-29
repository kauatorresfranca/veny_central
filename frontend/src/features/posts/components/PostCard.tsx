import { ETAPAS, FORMATOS, SITUACOES } from "../constants";
import type { Etapa, Post } from "../types";

type Props = { post: Post; onMudarEtapa: (id: number, etapa: Etapa) => void };

export default function PostCard({ post, onMudarEtapa }: Props) {
  return (
    <article className="card">
      <span className={`selo ${post.situacao}`}>{SITUACOES[post.situacao]}</span>
      <strong>{post.titulo}</strong>
      <small>{FORMATOS[post.formato]} em {post.midia === "video" ? "vídeo" : "foto"}</small>
      <select
        aria-label={`Etapa de ${post.titulo}`}
        value={post.etapa}
        onChange={(e) => onMudarEtapa(post.id, e.target.value as Etapa)}
      >
        {Object.entries(ETAPAS)
          .filter(([v]) => post.midia === "video" || v !== "gerando_video")
          .map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
      </select>
    </article>
  );
}
