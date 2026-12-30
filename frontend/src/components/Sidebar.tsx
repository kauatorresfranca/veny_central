import {
  CalendarDays, LayoutDashboard, ListChecks, Megaphone,
  Package, Truck, UserPlus, Users, type LucideIcon,
} from "lucide-react";
import "./sidebar.css";

type Modulo = { nome: string; icone: LucideIcon; ativo?: boolean };

const GRUPOS: { titulo: string; modulos: Modulo[] }[] = [
  { titulo: "Visão geral", modulos: [{ nome: "Dashboard", icone: LayoutDashboard }] },
  { titulo: "Marketing", modulos: [
    { nome: "Calendário de posts", icone: CalendarDays, ativo: true },
    { nome: "Influenciadores", icone: Megaphone, },
  ] },
  { titulo: "Operação", modulos: [
    { nome: "Tarefas", icone: ListChecks },
    { nome: "Estoque", icone: Package },
    { nome: "Logística", icone: Truck },
  ] },
  { titulo: "Relacionamento", modulos: [
    { nome: "Clientes", icone: Users },
    { nome: "Leads", icone: UserPlus },
  ] },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <img src="/logo.png" alt="Veny" />
      <nav>
        {GRUPOS.map((grupo) => (
          <div key={grupo.titulo} className="grupo">
            <p>{grupo.titulo}</p>
            {grupo.modulos.map(({ nome, icone: Icone, ativo }) => (
              <button
                key={nome}
                disabled={!ativo}
                aria-current={ativo ? "page" : undefined}
                title={ativo ? undefined : "Em breve"}
              >
                <Icone size={17} strokeWidth={1.7} aria-hidden />
                {nome}
              </button>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}