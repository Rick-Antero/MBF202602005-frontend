import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { clearSessionAfterUnauthorized } from "../../services/apiClient";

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
        if (response.status >= 500) {
          throw new Error("Não foi possível conectar ao servidor");
        }
        throw new Error(
          `Erro ao carregar detalhes do material (HTTP ${response.status}).`
        );
      }

      const data: MaterialDetalhe = await response.json();
      setMaterial(data);
    } catch (err) {
      if (err instanceof TypeError) {
        setErro("Não foi possível conectar ao servidor");
      } else {
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível conectar ao servidor"
        );
      }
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
        if (response.status === 409) {
          throw new Error(
            "Este material está vinculado a pontos de coleta ou solicitações e não pode ser excluído."
          );
        }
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
    <div className="mat-page">
      <section aria-labelledby="titulo-detalhe-material" className="mat-hero">
        <div className="mat-container">
          <Link to="/materiais" className="mat-back-link">
            ← Voltar para a listagem
          </Link>
          <p className="mat-eyebrow">Consulta do catálogo</p>
          <h1 id="titulo-detalhe-material" className="mat-title">
            Detalhes do material
          </h1>
        </div>
      </section>

      <div className="mat-main mat-container">
        {loading && (
          <div role="status" className="mat-alert-error">
            <p>
              <strong>Carregando detalhes do material...</strong>
            </p>
          </div>
        )}

        {!loading && erro && (
          <div role="alert" className="mat-alert-error">
            <p>
              <strong>{erro}</strong>
            </p>
            <button
              type="button"
              onClick={carregarDetalhe}
              className="mat-btn-secondary"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !erro && material && (
          <article className="mat-card">
            <div>
              <h2>{material.nome}</h2>
              <span className="mat-badge">{material.categoria}</span>
            </div>

            <dl className="mat-field">
              <div className="mat-field">
                <dt className="mat-label">Categoria</dt>
                <dd>{material.categoria}</dd>
              </div>

              {typeof material.ativo === "boolean" && (
                <div className="mat-field">
                  <dt className="mat-label">Situação</dt>
                  <dd>{material.ativo ? "Ativo" : "Inativo"}</dd>
                </div>
              )}

              <div className="mat-field">
                <dt className="mat-label">Descrição</dt>
                <dd>{material.descricao || "Sem descrição informada."}</dd>
              </div>
            </dl>

            {isAdmin && <div className="mat-actions">
              <Link
                to={`/materiais/${material.id}/editar`}
                className="mat-btn-primary"
              >
                Editar
              </Link>
              <button
                type="button"
                disabled={excluindo}
                onClick={handleExcluir}
                className="mat-btn-danger"
              >
                {excluindo ? "Excluindo..." : "Excluir"}
              </button>
            </div>}
          </article>
        )}
      </div>
    </div>
  );
}

export default MaterialDetalhePage;