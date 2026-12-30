import { useState } from "react";
import { ETAPAS, FORMATOS, SITUACOES } from "../constants";
import type { Etapa, Post } from "../types";
import PostModal from "./PostModal";
import "./card.css";

export type AcoesPost = {
  onMudarEtapa: (id: number, etapa: Etapa) => void;
  onArquivar: (post: Post) => void;
};

export default function PostCard({ post, ...acoes }: AcoesPost & { post: Post }) {
  const [aberto, setAberto] = useState(false);
  return (
    <article className="card">
      <div className="card-topo">
        <span className={`selo ${post.situacao}`}>{SITUACOES[post.situacao]}</span>
        <button className="pontos" onClick={() => setAberto(true)} aria-label={`Opções de ${post.titulo}`}>⋯</button>
      </div>
      <strong>{post.titulo}</strong>
      <small>{FORMATOS[post.formato]} em {post.midia === "video" ? "vídeo" : "foto"}</small>
      <small className="etapa">{ETAPAS[post.etapa]}</small>
      {aberto && <PostModal post={post} onFechar={() => setAberto(false)} {...acoes} />}
    </article>
  );
}
