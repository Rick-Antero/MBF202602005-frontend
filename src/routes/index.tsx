import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import ExemploDetalhe from "../pages/ExemploDetalhe";
import { MateriaisListPage } from "../pages/materiais/MateriaisListPage";
import { MaterialDetalhePage } from "../pages/materiais/MaterialDetalhePage";
import { MaterialFormPage } from "../pages/materiais/MaterialFormPage";
import PontoColetaDetalhePage from "../pages/pontos/PontoColetaDetalhePage";
import PontoColetaFormPage from "../pages/pontos/PontoColetaFormPage";
import PontosColetaListPage from "../pages/pontos/PontosColetaListPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import {
  AdminRoute,
  GuestRoute,
  ProtectedRoute,
} from "../components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <GuestRoute><LoginPage /></GuestRoute> },
      { path: "cadastro", element: <GuestRoute><RegisterPage /></GuestRoute> },
      {
        path: "pontos-coleta",
        element: <ProtectedRoute><PontosColetaListPage /></ProtectedRoute>,
      },
      {
        path: "pontos-coleta/novo",
        element: <AdminRoute><PontoColetaFormPage /></AdminRoute>,
      },
      {
        path: "pontos-coleta/:id",
        element: <ProtectedRoute><PontoColetaDetalhePage /></ProtectedRoute>,
      },
      {
        path: "pontos-coleta/:id/editar",
        element: <AdminRoute><PontoColetaFormPage /></AdminRoute>,
      },
      {
        path: "materiais",
        element: <ProtectedRoute><MateriaisListPage /></ProtectedRoute>,
      },
      {
        path: "materiais/novo",
        element: <AdminRoute><MaterialFormPage /></AdminRoute>,
      },
      {
        path: "materiais/:id",
        element: <ProtectedRoute><MaterialDetalhePage /></ProtectedRoute>,
      },
      {
        path: "materiais/:id/editar",
        element: <AdminRoute><MaterialFormPage /></AdminRoute>,
      },
      { path: "exemplo/:id", element: <ExemploDetalhe /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
