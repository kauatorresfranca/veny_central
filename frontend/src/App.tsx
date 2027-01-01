import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Sidebar from "./components/Sidebar";
import EstoquePage from "./features/estoque/EstoquePage";
import PedidosPage from "./features/estoque/PedidosPage";
import InfluenciadoresPage from "./features/influenciadores/InfluenciadoresPage";
import CalendarioPage from "./features/posts/CalendarioPage";
import TarefasPage from "./features/tarefas/TarefasPage";
import Carregando from "./components/Carregando";
import ClientesPage from "./features/clientes/ClientesPage";
import "./styles/vazio.css";

import "./styles/global.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Carregando />
        <Sidebar />
        <Routes>
          <Route path="/calendario" element={<CalendarioPage />} />
          <Route path="/influenciadores" element={<InfluenciadoresPage />} />
          <Route path="/tarefas" element={<TarefasPage />} />
          <Route path="/estoque" element={<EstoquePage />} />
          <Route path="/pedidos" element={<PedidosPage />} />
          <Route path="/clientes" element={<ClientesPage />} />
          <Route path="*" element={<Navigate to="/calendario" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
    
  );
}
