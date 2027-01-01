import { useEffect, useState } from "react";
import "./carregando.css";

// conta as requisições em andamento de todo o sistema, em um lugar só
let pendentes = 0;
const original = window.fetch.bind(window);
const avisar = () => window.dispatchEvent(new Event("requisicoes"));

window.fetch = async (...args) => {
  pendentes++; avisar();
  try { return await original(...args); }
  finally { pendentes--; avisar(); }
};

export default function Carregando() {
  const [ativo, setAtivo] = useState(pendentes > 0);

  useEffect(() => {
    const atualizar = () => {
      setAtivo(pendentes > 0);
      document.body.classList.toggle("carregando", pendentes > 0);
    };
    atualizar();
    window.addEventListener("requisicoes", atualizar);
    return () => window.removeEventListener("requisicoes", atualizar);
  }, []);

  return ativo ? <div className="barra" role="progressbar" aria-label="Carregando" /> : null;
}
