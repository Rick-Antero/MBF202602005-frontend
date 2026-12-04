import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import ExemploDetalhe from "../pages/ExemploDetalhe";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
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
import SolicitacoesListPage from "../pages/solicitacoes/SolicitacoesListPage";
import SolicitacaoFormPage from "../pages/solicitacoes/SolicitacaoFormPage";
import SolicitacaoDetalhePage from "../pages/solicitacoes/SolicitacaoDetalhePage";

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
      {
        path: "solicitacoes",
        element: <ProtectedRoute><SolicitacoesListPage /></ProtectedRoute>,
      },
      {
        path: "solicitacoes/nova",
        element: <ProtectedRoute><SolicitacaoFormPage /></ProtectedRoute>,
      },
      {
        path: "solicitacoes/:id",
        element: <ProtectedRoute><SolicitacaoDetalhePage /></ProtectedRoute>,
      },
      { path: "exemplo/:id", element: <ExemploDetalhe /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
