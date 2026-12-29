import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Post } from "./App";

export default function NovoPost({ onCriado }: { onCriado: (p: Post) => void }) {
  const [form, setForm] = useState({
    titulo: "", formato: "post", midia: "foto", data_publicacao: "", prazo: "",
  });
  const [erro, setErro] = useState("");
  const reels = form.formato === "reels";

  const campo = (nome: keyof typeof form) => ({
    value: form[nome],
    required: true,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [nome]: e.target.value }),
  });

  async function salvar(e: FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, midia: reels ? "video" : form.midia }),
    });
    if (!r.ok) return setErro("Não consegui salvar. O prazo é até a data de publicação?");
    onCriado(await r.json());
    setForm({ ...form, titulo: "" });
    setErro("");
  }

  return (
    <form onSubmit={salvar}>
      <input placeholder="Título do post" {...campo("titulo")} />
      <select {...campo("formato")}>
        <option value="post">Post</option>
        <option value="reels">Reels</option>
        <option value="stories">Stories</option>
        <option value="comunidade">Comunidade</option>
      </select>
      <select {...campo("midia")} value={reels ? "video" : form.midia} disabled={reels}>
        <option value="foto">Foto</option>
        <option value="video">Vídeo</option>
      </select>
      <label>Publicar em <input type="date" {...campo("data_publicacao")} /></label>
      <label>Ficar pronto até <input type="date" max={form.data_publicacao} {...campo("prazo")} /></label>
      <button>Adicionar</button>
      {erro && <p>{erro}</p>}
    </form>
  );
}