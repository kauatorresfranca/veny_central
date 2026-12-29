import { useState, type ChangeEvent, type FormEvent } from "react";
import { FORMATOS } from "../constants";
import type { NovoPost } from "../types";

const VAZIO: NovoPost = { titulo: "", formato: "post", midia: "foto", data_publicacao: "", prazo: "" };

export default function NovoPostForm({ onCriar }: { onCriar: (p: NovoPost) => Promise<void> }) {
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState("");
  const reels = form.formato === "reels";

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
      setForm({ ...form, titulo: "" });
      setErro("");
    } catch (err) {
      setErro((err as Error).message);
    }
  }

  return (
    <form className="novo" onSubmit={salvar}>
      <input className="titulo" placeholder="Título do post" {...campo("titulo")} />
      <select {...campo("formato")}>
        {Object.entries(FORMATOS).map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
      </select>
      <select {...campo("midia")} value={reels ? "video" : form.midia} disabled={reels}>
        <option value="foto">Foto</option>
        <option value="video">Vídeo</option>
      </select>
      <label>Publicar em <input type="date" {...campo("data_publicacao")} /></label>
      <label>Pronto até <input type="date" max={form.data_publicacao} {...campo("prazo")} /></label>
      <button className="principal">Adicionar</button>
      {erro && <p role="alert">{erro}</p>}
    </form>
  );
}
