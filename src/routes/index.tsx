import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import Home from "../App";
import NotFound from "../pages/NotFound";
import ExemploDetalhe from "../pages/ExemploDetalhe";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },

      { path: "exemplo/:id", element: <ExemploDetalhe /> },

      // Cada integrante adiciona as rotas da sua tela aqui. Exemplos:
      // { path: "materiais", element: <MaterialList /> },
      // { path: "materiais/:id", element: <MaterialDetail /> },

      { path: "*", element: <NotFound /> },
    ],
  },
]);