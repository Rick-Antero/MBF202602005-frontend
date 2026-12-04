import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { clearSessionAfterUnauthorized } from "../../services/apiClient";
import "./materiais.css";

export interface MaterialDetalhe {
  id: number | string;
  nome: string;
  categoria: string;
  descricao?: string | null;
  ativo?: boolean;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function MaterialDetalhePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [material, setMaterial] = useState<MaterialDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const carregarDetalhe = useCallback(async () => {
    if (!id) {
      setErro("ID do material não informado.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErro(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/materiais/${id}`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        clearSessionAfterUnauthorized(response.status);
        if (response.status === 404) {
          throw new Error("Material não encontrado.");
        }
        throw new Error(
          `Erro ao carregar detalhes do material (HTTP ${response.status}).`
        );
      }

      const data: MaterialDetalhe = await response.json();
      setMaterial(data);
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os detalhes do material."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    carregarDetalhe();
  }, [carregarDetalhe]);

  async function handleExcluir() {
    if (!material) return;

    const confirmou = window.confirm(
      `Deseja realmente excluir o material "${material.nome}"?`
    );
    if (!confirmou) return;

    setExcluindo(true);
    setErro(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/materiais/${material.id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        clearSessionAfterUnauthorized(response.status);
        throw new Error(`Erro ao excluir material (HTTP ${response.status}).`);
      }

      navigate("/materiais", { replace: true });
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir o material."
      );
      setExcluindo(false);
    }
  }

  return (
    <section className="materiais-page materiais-page--detail" aria-labelledby="titulo-detalhe-material">
      <header className="materiais-page__header">
        <Link to="/materiais">Voltar para a listagem</Link>
        <h1 id="titulo-detalhe-material">Detalhes do Material</h1>
      </header>

      {loading && (
        <div className="materiais-state" role="status">
          <p>Carregando detalhes do material...</p>
        </div>
      )}

      {!loading && erro && (
        <div className="materiais-alert materiais-alert--error" role="alert">
          <p>{erro}</p>
          <button type="button" onClick={carregarDetalhe}>
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !erro && material && (
        <article className="material-detail-card">
          <h2>{material.nome}</h2>

          <dl className="material-details">
            <div>
              <dt>Categoria</dt>
              <dd>{material.categoria}</dd>
            </div>

            <div>
              <dt>Descrição</dt>
              <dd>{material.descricao || "Sem descrição informada."}</dd>
            </div>

            {typeof material.ativo === "boolean" && (
              <div>
                <dt>Status</dt>
                <dd>{material.ativo ? "Ativo" : "Inativo"}</dd>
              </div>
            )}
          </dl>

          {isAdmin && <div className="material-card__actions">
            <Link to={`/materiais/${material.id}/editar`}>Editar</Link>
            <button
              type="button"
              disabled={excluindo}
              onClick={handleExcluir}
            >
              {excluindo ? "Excluindo..." : "Excluir"}
            </button>
          </div>}
        </article>
      )}
    </section>
  );
}

export default MaterialDetalhePage;
