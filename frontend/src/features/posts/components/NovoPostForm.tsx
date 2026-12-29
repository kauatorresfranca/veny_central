import { useState, type ChangeEvent, type FormEvent } from "react";
import { iso, somaDias } from "../../../lib/dates";
import { FORMATOS } from "../constants";
import type { NovoPost } from "../types";

type Props = {
  dataInicial: string;
  onCriar: (p: NovoPost) => Promise<void>;
  onFechar: () => void;
};

// sugere o prazo 2 dias antes da publicação, nunca antes de hoje
function prazoSugerido(data: string) {
  if (!data) return "";
  const sugerido = iso(somaDias(new Date(`${data}T00:00:00`), -2));
  const hoje = iso(new Date());
  return sugerido < hoje ? hoje : sugerido;
}

export default function NovoPostForm({ dataInicial, onCriar, onFechar }: Props) {
  const [form, setForm] = useState<NovoPost>({
    titulo: "", formato: "post", midia: "foto",
    data_publicacao: dataInicial, prazo: prazoSugerido(dataInicial),
  });
  const [aviso, setAviso] = useState("");
  const reels = form.formato === "reels";
  const hoje = iso(new Date());

  const campo = (nome: keyof NovoPost) => ({
    value: form[nome],
    required: true,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [nome]: e.target.value }),
  });

  async function salvar(e: FormEvent) {
    e.preventDefault();
    try {
      await onCriar({ ...form, midia: reels ? "video" : form.midia });
      setAviso(`“${form.titulo}” adicionado`);
      setForm({ ...form, titulo: "" });
    } catch (err) {
      setAviso((err as Error).message);
    }
  }

  return (
    <aside className="painel" onKeyDown={(e) => e.key === "Escape" && onFechar()}>
      <form onSubmit={salvar}>
        <div className="painel-topo">
          <h2>Novo post</h2>
          <button type="button" onClick={onFechar}>Fechar</button>
        </div>
        <label>Título <input autoFocus {...campo("titulo")} /></label>
        <label>Formato
          <select {...campo("formato")}>
            {Object.entries(FORMATOS).map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
          </select>
        </label>
        <label>Mídia
          <select {...campo("midia")} value={reels ? "video" : form.midia} disabled={reels}>
            <option value="foto">Foto</option>
            <option value="video">Vídeo</option>
          </select>
        </label>
        <label>Publicar em <input type="date" min={hoje} {...campo("data_publicacao")} /></label>
        <label>Ficar pronto até
          <input type="date" min={hoje} max={form.data_publicacao} {...campo("prazo")} />
        </label>
        <button className="principal">Adicionar post</button>
        <p aria-live="polite">{aviso}</p>
      </form>
    </aside>
  );
}
