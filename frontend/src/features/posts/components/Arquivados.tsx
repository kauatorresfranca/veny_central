import { Archive } from "lucide-react";
import { useRef, useState } from "react";
import { listarArquivados } from "../api";
import type { Post } from "../types";

export default function Arquivados({ onRestaurar }: { onRestaurar: (p: Post) => Promise<void> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [lista, setLista] = useState<Post[]>([]);
  const [aviso, setAviso] = useState("");

  async function abrir() {
    ref.current?.showModal();
    setAviso("Carregando...");
    try {
      const dados = await listarArquivados();
      setLista(dados);
      setAviso(dados.length ? "" : "Nenhum post arquivado");
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  async function restaurar(post: Post) {
    try {
      await onRestaurar(post);
      setLista((atual) => atual.filter((p) => p.id !== post.id));
      setAviso(`“${post.titulo}” desarquivado`);
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  return (
    <>
      <button onClick={abrir} aria-label="Ver arquivados" title="Arquivados">
        <Archive size={17} strokeWidth={1.7} />
      </button>
      <dialog ref={ref} className="modal"
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
        <div>
          <h3>Arquivados</h3>
          <p aria-live="polite">{aviso}</p>
          {lista.map((p) => (
            <button key={p.id} onClick={() => restaurar(p)}>
              <span>{p.titulo} · {p.data_publicacao.split("-").reverse().join("/")}</span>
              <b>Desarquivar</b>
            </button>
          ))}
          <hr />
          <button onClick={() => ref.current?.close()}>Fechar</button>
        </div>
      </dialog>
    </>
  );
}
