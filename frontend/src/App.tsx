import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Sidebar from "./components/Sidebar";
import InfluenciadoresPage from "./features/influenciadores/InfluenciadoresPage";
import CalendarioPage from "./features/posts/CalendarioPage";
import TarefasPage from "./features/tarefas/TarefasPage";
import "./styles/global.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Sidebar />
        <Routes>
          <Route path="/calendario" element={<CalendarioPage />} />
          <Route path="/influenciadores" element={<InfluenciadoresPage />} />
          <Route path="/tarefas" element={<TarefasPage />} />
          <Route path="*" element={<Navigate to="/calendario" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
