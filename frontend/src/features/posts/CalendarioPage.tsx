import { useState } from "react";
import { curta, iso, segundaDe, somaDias } from "../../lib/dates";
import DiaColuna from "./components/DiaColuna";
import NovoPostForm from "./components/NovoPostForm";
import ResumoSemana from "./components/ResumoSemana";
import { usePosts } from "./usePosts";
import "./posts.css";

export default function CalendarioPage() {
  const [inicio, setInicio] = useState(() => segundaDe(new Date()));
  // null = painel fechado; "" = aberto sem data; "AAAA-MM-DD" = aberto no dia
  const [novoEm, setNovoEm] = useState<string | null>(null);
  const { posts, erro, criar, mudarEtapa } = usePosts(inicio);

  const dias = Array.from({ length: 7 }, (_, i) => somaDias(inicio, i));
  const datas = dias.map(iso);
  const daSemana = posts.filter((p) => datas.includes(p.data_publicacao));

  return (
    <main>
      <header>
        <h1>{curta(inicio)} a {curta(somaDias(inicio, 6))}</h1>
        <div className="acoes">
          <div className="segmento">
            <button onClick={() => setInicio(somaDias(inicio, -7))} aria-label="Semana anterior">‹</button>
            <button onClick={() => setInicio(segundaDe(new Date()))}>Hoje</button>
            <button onClick={() => setInicio(somaDias(inicio, 7))} aria-label="Próxima semana">›</button>
          </div>
          <button className="principal" onClick={() => setNovoEm("")}>Novo post</button>
        </div>
      </header>
      <ResumoSemana posts={daSemana} />
      {erro && <p role="alert">{erro}</p>}
      <div className="semana">
        {dias.map((dia) => (
          <DiaColuna
            key={iso(dia)}
            dia={dia}
            posts={daSemana.filter((p) => p.data_publicacao === iso(dia))}
            onMudarEtapa={mudarEtapa}
            onNovo={() => setNovoEm(iso(dia))}
          />
        ))}
      </div>
      {novoEm !== null && (
        <NovoPostForm key={novoEm} dataInicial={novoEm} onCriar={criar} onFechar={() => setNovoEm(null)} />
      )}
    </main>
  );
}
