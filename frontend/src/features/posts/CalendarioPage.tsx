import { useState } from "react";
import { curta, iso, segundaDe, somaDias } from "../../lib/dates";
import DiaColuna from "./components/DiaColuna";
import Filtros, { filtrar, type Filtro } from "./components/Filtros";
import NovoPostForm from "./components/NovoPostForm";
import { usePosts } from "./usePosts";
import "./posts.css";
import Arquivados from "./components/Arquivados";

function nomeDaSemana(inicio: Date) {
  const semanas = Math.round((inicio.getTime() - segundaDe(new Date()).getTime()) / (7 * 864e5));
  if (semanas === 0) return "Esta semana";
  if (semanas === 1) return "Próxima semana";
  if (semanas === -1) return "Semana passada";
  return semanas > 0 ? `Em ${semanas} semanas` : `Há ${-semanas} semanas`;
}

export default function CalendarioPage() {
  const [inicio, setInicio] = useState(() => segundaDe(new Date()));
  const [novoEm, setNovoEm] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>({ situacao: "todos", formato: "todos" });
  const { posts, erro, arquivado, criar, mudarEtapa, arquivar, desfazer, restaurar } = usePosts(inicio);
  

  const dias = Array.from({ length: 7 }, (_, i) => somaDias(inicio, i));
  const datas = dias.map(iso);
  const daSemana = posts.filter((p) => datas.includes(p.data_publicacao));
  const visiveis = filtrar(daSemana, filtro);

  // se já está nesta semana, mantém o mesmo objeto e não busca de novo
  function irParaHoje() {
    const semana = segundaDe(new Date());
    setInicio((atual) => (iso(atual) === iso(semana) ? atual : semana));
  }

  return (
    <main>
      <header>
        <h1>{curta(inicio)} a {curta(somaDias(inicio, 6))}</h1>
        <div className="acoes">
          <div className="segmento">
            <button onClick={() => setInicio(somaDias(inicio, -7))} aria-label="Semana anterior">‹</button>
            <button className="semana-atual" title="Voltar para esta semana" onClick={irParaHoje}>
              {nomeDaSemana(inicio)}
            </button>
            <button onClick={() => setInicio(somaDias(inicio, 7))} aria-label="Próxima semana">›</button>
          </div>
          <Arquivados onRestaurar={restaurar} />
          <button className="principal" onClick={() => setNovoEm("")}>Novo post</button>
        </div>
      </header>
      <Filtros posts={daSemana} filtro={filtro} onMudar={setFiltro} />
      {erro && <p role="alert">{erro}</p>}
      <div className="semana">
        {dias.map((dia) => (
          <DiaColuna
            key={iso(dia)}
            dia={dia}
            posts={visiveis.filter((p) => p.data_publicacao === iso(dia))}
            onMudarEtapa={mudarEtapa}
            onArquivar={arquivar}
            onNovo={() => setNovoEm(iso(dia))}
          />
        ))}
      </div>
      {arquivado && (
        <div className="desfazer" role="status">
          Post arquivado <button onClick={desfazer}>Desfazer</button>
        </div>
      )}
      {novoEm !== null && (
        <NovoPostForm key={novoEm} dataInicial={novoEm} onCriar={criar} onFechar={() => setNovoEm(null)} />
      )}
    </main>
  );
}
