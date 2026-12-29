import { useEffect, useState } from "react";
import { iso, somaDias } from "../../lib/dates";
import * as api from "./api";
import type { Etapa, NovoPost, Post } from "./types";

export function usePosts(inicio: Date) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let atual = true;
    // uma semana pode pegar dois meses
    const meses = new Set([iso(inicio).slice(0, 7), iso(somaDias(inicio, 6)).slice(0, 7)]);
    Promise.all([...meses].map(api.listarPosts))
      .then((listas) => { if (atual) { setPosts(listas.flat()); setErro(""); } })
      .catch((e: Error) => { if (atual) setErro(e.message); });
    return () => { atual = false; };
  }, [inicio]);

  async function criar(dados: NovoPost) {
    const novo = await api.criarPost(dados);
    setPosts((lista) => [...lista, novo]);
  }

  async function mudarEtapa(id: number, etapa: Etapa) {
    try {
      const novo = await api.mudarEtapa(id, etapa);
      setPosts((lista) => lista.map((p) => (p.id === id ? novo : p)));
      setErro("");
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return { posts, erro, criar, mudarEtapa };
}
