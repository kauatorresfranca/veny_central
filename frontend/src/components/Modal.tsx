import { useEffect, useRef, type ReactNode } from "react";
import "./modal.css";

type Props = { titulo: string; onFechar: () => void; children: ReactNode };

export default function Modal({ titulo, onFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="janela" onClose={onFechar}>
      <div className="janela-topo">
        <h2>{titulo}</h2>
        <button type="button" onClick={onFechar}>Fechar</button>
      </div>
      {children}
    </dialog>
  );
}
