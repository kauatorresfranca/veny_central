import Sidebar from "./components/Sidebar";
import CalendarioPage from "./features/posts/CalendarioPage";
import "./styles/global.css";

export default function App() {
  return (
    <div className="app">
      <Sidebar />
      <CalendarioPage />
    </div>
  );
}
