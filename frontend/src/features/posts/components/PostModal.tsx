import { useEffect, useRef } from "react";
import { ETAPAS } from "../constants";
import type { Etapa, Post } from "../types";
import type { AcoesPost } from "./PostCard";

type Props = AcoesPost & { post: Post; onFechar: () => void };

export default function PostModal({ post, onFechar, onMudarEtapa, onArquivar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);

  const etapas = (Object.keys(ETAPAS) as Etapa[])
    .filter((e) => post.midia === "video" || e !== "gerando_video");

  return (
    // o <dialog> já trata Esc e foco; clicar no fundo também fecha
    <dialog ref={ref} className="modal" onClose={onFechar}
      onClick={(e) => e.target === e.currentTarget && onFechar()}>
      <div>
        <h3>{post.titulo}</h3>
        <p>Etapa</p>
        {etapas.map((e) => (
          <button key={e} aria-pressed={e === post.etapa}
            onClick={() => { if (e !== post.etapa) onMudarEtapa(post.id, e); onFechar(); }}>
            {ETAPAS[e]}{e === post.etapa && <span>✓</span>}
          </button>
        ))}
        <hr />
        <button onClick={() => { onArquivar(post); onFechar(); }}>Arquivar post</button>
        <button onClick={onFechar}>Cancelar</button>
      </div>
    </dialog>
  );
}
