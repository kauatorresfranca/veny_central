import NovoPost from "./NovoPost";
import { useEffect, useState } from "react";
import "./App.css";


export type Post = {
  id: number; titulo: string; formato: string; midia: "foto" | "video";
  etapa: string; data_publicacao: string; situacao: string;
};

const ETAPAS = ["a_fazer", "gerando_imagens", "gerando_video", "edicao", "pronto", "publicado"];

const somaDias = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// getDay(): domingo = 0. A conta volta até a segunda-feira
const segundaDe = (d: Date) => somaDias(d, -((d.getDay() + 6) % 7));

// AAAA-MM-DD no horário local
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function App() {
  const [inicio, setInicio] = useState(() => segundaDe(new Date()));
  const [posts, setPosts] = useState<Post[]>([]);
  const [erro, setErro] = useState("");
  const dias = Array.from({ length: 7 }, (_, i) => somaDias(inicio, i));

  useEffect(() => {
    let atual = true;
    // uma semana pode pegar dois meses
    const meses = new Set([iso(inicio).slice(0, 7), iso(somaDias(inicio, 6)).slice(0, 7)]);

    Promise.all(
      [...meses].map(async (mes) => {
        const r = await fetch(`/api/posts?mes=${mes}`);
        if (!r.ok) throw new Error();
        return (await r.json()) as Post[];
      })
    )
      .then((listas) => { if (atual) { setPosts(listas.flat()); setErro(""); } })
      .catch(() => { if (atual) setErro("Não consegui carregar os posts"); });

    return () => { atual = false; };
  }, [inicio]);

  async function mudarEtapa(id: number, etapa: string) {
    const r = await fetch(`/api/posts/${id}/etapa`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ etapa }),
    });
    if (!r.ok) return setErro("Não consegui mudar a etapa");
    const novo: Post = await r.json();
    setPosts((lista) => lista.map((p) => (p.id === id ? novo : p)));
    setErro("");
  }

  return (
    <main>
      <header>
        <button onClick={() => setInicio(somaDias(inicio, -7))}>← Anterior</button>
        <h1>Semana de {inicio.toLocaleDateString("pt-BR")}</h1>
        <button onClick={() => setInicio(somaDias(inicio, 7))}>Próxima →</button>
      </header>
      <NovoPost onCriado={(novo) => setPosts((lista) => [...lista, novo])} />
      {erro && <p>{erro}</p>}
      <div className="semana">
        {dias.map((dia) => (
          <section key={iso(dia)}>
            <h2>{dia.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" })}</h2>
            {posts.filter((p) => p.data_publicacao === iso(dia)).map((p) => (
              <article key={p.id} className={p.situacao}>
                <strong>{p.titulo}</strong>
                <small>{p.formato} · {p.situacao.replace("_", " ")}</small>
                <select value={p.etapa} onChange={(e) => mudarEtapa(p.id, e.target.value)}>
                  {ETAPAS.filter((e) => p.midia === "video" || e !== "gerando_video").map((e) => (
                    <option key={e} value={e}>{e.replace("_", " ")}</option>
                  ))}
                </select>
              </article>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}