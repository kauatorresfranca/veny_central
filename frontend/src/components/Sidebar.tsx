import {
  CalendarDays, LayoutDashboard, ListChecks, Megaphone, Package,
  ShoppingBag, Truck, UserPlus, Users, type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router";
import "./sidebar.css";

type Modulo = { nome: string; icone: LucideIcon; rota?: string };

const GRUPOS: { titulo: string; modulos: Modulo[] }[] = [
  { titulo: "Visão geral", modulos: [{ nome: "Dashboard", icone: LayoutDashboard }] },
  { titulo: "Marketing", modulos: [
    { nome: "Calendário de posts", icone: CalendarDays, rota: "/calendario" },
    { nome: "Influenciadores", icone: Megaphone, rota: "/influenciadores" },
  ] },
  { titulo: "Operação", modulos: [
    { nome: "Tarefas", icone: ListChecks, rota: "/tarefas" },
    { nome: "Pedidos", icone: ShoppingBag, rota: "/pedidos" },
    { nome: "Estoque", icone: Package, rota: "/estoque" },
    { nome: "Logística", icone: Truck },
  ] },
  { titulo: "Relacionamento", modulos: [
    { nome: "Clientes", icone: Users, rota: "/clientes" },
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
            {grupo.modulos.map(({ nome, icone: Icone, rota }) => {
              const conteudo = <><Icone size={17} strokeWidth={1.7} aria-hidden />{nome}</>;
              return rota
                ? <NavLink key={nome} to={rota}>{conteudo}</NavLink>
                : <button key={nome} disabled title="Em breve">{conteudo}</button>;
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
