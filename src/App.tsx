import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MateriaisListPage } from "./pages/materiais/MateriaisListPage";
import { MaterialDetalhePage } from "./pages/materiais/MaterialDetalhePage";
import { MaterialFormPage } from "./pages/materiais/MaterialFormPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/materiais" replace />} />
        <Route path="/materiais" element={<MateriaisListPage />} />
        <Route path="/materiais/novo" element={<MaterialFormPage />} />
        <Route path="/materiais/:id" element={<MaterialDetalhePage />} />
        <Route path="/materiais/:id/editar" element={<MaterialFormPage />} />
        <Route path="*" element={<Navigate to="/materiais" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;