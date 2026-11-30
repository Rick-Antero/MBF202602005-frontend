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
import SolicitacoesListPage from "../pages/solicitacoes/SolicitacoesListPage";
import SolicitacaoFormPage from "../pages/solicitacoes/SolicitacaoFormPage";
import SolicitacaoDetalhePage from "../pages/solicitacoes/SolicitacaoDetalhePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "pontos-coleta", element: <PontosColetaListPage /> },
      { path: "pontos-coleta/novo", element: <PontoColetaFormPage /> },
      { path: "pontos-coleta/:id", element: <PontoColetaDetalhePage /> },
      { path: "pontos-coleta/:id/editar", element: <PontoColetaFormPage /> },
      { path: "materiais", element: <MateriaisListPage /> },
      { path: "materiais/novo", element: <MaterialFormPage /> },
      { path: "materiais/:id", element: <MaterialDetalhePage /> },
      { path: "materiais/:id/editar", element: <MaterialFormPage /> },
      { path: "solicitacoes", element: <SolicitacoesListPage /> },
      { path: "solicitacoes/nova", element: <SolicitacaoFormPage /> },
      { path: "solicitacoes/:id", element: <SolicitacaoDetalhePage /> },
      { path: "exemplo/:id", element: <ExemploDetalhe /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
