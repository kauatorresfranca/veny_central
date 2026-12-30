import { useEffect, useState } from "react";
import { iso, somaDias } from "../../lib/dates";
import * as api from "./api";
import type { Etapa, NovoPost, Post } from "./types";

export function usePosts(inicio: Date) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [erro, setErro] = useState("");
  const [arquivado, setArquivado] = useState<Post | null>(null);

  useEffect(() => {
  if (!arquivado) return;
  const timer = setTimeout(() => setArquivado(null), 3000);
  return () => clearTimeout(timer);
}, [arquivado]);

  useEffect(() => {
    let atual = true;
    const meses = new Set([iso(inicio).slice(0, 7), iso(somaDias(inicio, 6)).slice(0, 7)]);
    Promise.all([...meses].map(api.listarPosts))
      .then((listas) => { if (atual) { setPosts(listas.flat()); setErro(""); } })
      .catch((e: Error) => { if (atual) setErro(e.message); });
    return () => { atual = false; };
  }, [inicio]);

  const trocar = (novo: Post) =>
    setPosts((lista) => [...lista.filter((p) => p.id !== novo.id), novo]
      .sort((a, b) => a.id - b.id));

  // roda uma ação e mostra o erro, se houver
  async function tentar(acao: () => Promise<void>) {
    try { await acao(); setErro(""); }
    catch (e) { setErro((e as Error).message); }
  }

  const criar = async (dados: NovoPost) => trocar(await api.criarPost(dados));
  const mudarEtapa = (id: number, etapa: Etapa) =>
    tentar(async () => trocar(await api.mudarEtapa(id, etapa)));
  const arquivar = (post: Post) => tentar(async () => {
    await api.arquivar(post.id, true);
    setPosts((lista) => lista.filter((p) => p.id !== post.id));
    setArquivado(post);
  });
  const desfazer = () => tentar(async () => {
    if (!arquivado) return;
    trocar(await api.arquivar(arquivado.id, false));
    setArquivado(null);
  });

  const restaurar = async (post: Post) => {
  trocar(await api.arquivar(post.id, false));
  if (arquivado?.id === post.id) setArquivado(null);
};

  return { posts, erro, arquivado, criar, mudarEtapa, arquivar, desfazer, restaurar };
}
