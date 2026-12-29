const MODULOS = [
  { nome: "Calendário de posts", ativo: true },
  { nome: "Tarefas" },
  { nome: "Estoque" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <img src="/logo.png" alt="Veny" />
      <nav>
        {MODULOS.map((m) => (
          <button key={m.nome} disabled={!m.ativo} aria-current={m.ativo ? "page" : undefined}>
            {m.nome}
            {!m.ativo && <small>em breve</small>}
          </button>
        ))}
      </nav>
    </aside>
  );
}
